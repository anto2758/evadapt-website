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
  CENTER_TRAVEL_VH,
  centerSlowProgressAt,
  COMPOSITION_DOWN_PX,
  LAB_SCROLL_VH,
  LINES_COMPLETE_AT,
  MID_RING_FADE_END,
  MID_RING_FADE_START,
  midRingBetweenVhAt,
  OUTER_EXIT_VH,
  HUB_EXPAND_END,
  HUB_EXPAND_START,
  HUB_EXIT_END,
  PRE_EXPAND_START,
  SETTLE_AT,
  SETTLE_RISE_PX,
  SETTLE_RISE_VH,
  settleProgressAt,
  UNSTICK_START,
  unstickProgressAt,
} from "./lab-timing";
import { useMarketingScrollSurface } from "./marketing-page-shell";

export {
  centerSlowProgressAt,
  centerSlowYAt,
  centerTravelVhAt,
  CENTER_TRAVEL_VH,
  COMPOSITION_DOWN_PX,
  compositionYAt,
  easeCenterSlow,
  HUB_EXPAND_END,
  HUB_EXPAND_SCALE,
  HUB_EXPAND_SPAN,
  HUB_EXPAND_START,
  HUB_EXIT_END,
  HUB_EXIT_SPAN,
  HUB_EXIT_START,
  HUB_EXIT_VH,
  hubExpandExitProgressAt,
  hubExpandPoseAt,
  hubExpandProgressAt,
  hubExpandStemOpacityAt,
  INNER_FADE_START,
  innerFadeOpacityAt,
  isCompositionPinned,
  LAB_SCROLL_VH,
  LINE_SCROLL,
  lineProgressAt,
  LINES_COMPLETE_AT,
  maxLineProgressAt,
  MID_RING_FADE_END,
  MID_RING_FADE_START,
  MID_RING_FRAC_NEAR_CENTRE,
  MID_RING_FRAC_NEAR_OUTER,
  MID_RING_FRAC_UNDERBELLY,
  MID_RING_LAG_POWER,
  MID_RING_SCROLL_DELAY,
  MID_RING_TRAIL_DELAY,
  MID_RING_TRAVEL_FRAC,
  midRingBetweenVhAt,
  midRingBetweenYAt,
  midRingFadeOpacityAt,
  midRingTrailFromCenter,
  midRingTrailFromUnstickT,
  midRingTrailProgressAt,
  midRingTrailYAt,
  midRingTravelVhAt,
  minLineProgressAt,
  OUTER_EXIT_VH,
  outerExitVhAt,
  scrollPhaseAt,
  SETTLE_AT,
  SETTLE_HUB_FRAC,
  SETTLE_RISE_PX,
  SETTLE_RISE_VH,
  settleProgressAt,
  stemStretchAt,
  stemUnstickSvg,
  stemUnstickSvgFromMapPx,
  STEM_RELATIVE_EXIT_VH,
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

/**
 * Light Framer smooth only — high stiffness / damping, low mass.
 * Motion shape is f(scroll); springs must not dominate or invent lag/lead.
 */
const LIGHT_SMOOTH = { stiffness: 380, damping: 44, mass: 0.3 } as const;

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
 * 0→1 after UNSTICK_START — ease-in-out cubic over UNSTICK_SPAN, light-smoothed, then frozen.
 * Shared by cards, title, outermost ring, stem stretch.
 *
 * HARD GATE: stays exactly 0 until scroll passes lines-complete + buffer.
 * Target holds at 1 so deep scroll settles (no remap).
 */
export function useUnstickProgress(
  scrollYProgress: MotionValue<number>,
  reduceMotion: boolean | null
) {
  const raw = useTransform(scrollYProgress, (p) => {
    if (reduceMotion) return 0;
    return unstickProgressAt(p);
  });
  return useSpring(raw, LIGHT_SMOOTH);
}

/**
 * Tiny micro-rise into low sticky hold (plus COMPOSITION_DOWN_PX).
 * Light smooth on settle so reverse scroll doesn't micro-snap.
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
  const smoothProgress = useSpring(rawProgress, LIGHT_SMOOTH);
  return useTransform(smoothProgress, (eased) => {
    if (reduceMotion) {
      return `calc(0vh + ${COMPOSITION_DOWN_PX}px)`;
    }
    const t = 1 - Math.min(1, Math.max(0, eased));
    return `calc(${t * startOffsetVh}vh + ${t * startOffsetPx + COMPOSITION_DOWN_PX}px)`;
  });
}

/**
 * Ease outer composition into scroll after hub + buffer.
 * −100vh with light-smoothed unstick progress.
 */
export function useCompositionUnstick(unstickProgress: MotionValue<number>) {
  return useTransform(unstickProgress, (eased) => `${eased * -100}vh`);
}

/**
 * Centre-disc progress — same smoothstep as unstick (identity of
 * centerSlowProgressAt). Prefer passing useUnstickProgress into
 * useCenterSlowYFromProgress / fade so springs cannot diverge at the gate.
 */
export function useCenterSlowProgress(
  scrollYProgress: MotionValue<number>,
  reduceMotion: boolean | null
) {
  const raw = useTransform(scrollYProgress, (p) => {
    if (reduceMotion) return 0;
    return centerSlowProgressAt(p);
  });
  return useSpring(raw, LIGHT_SMOOTH);
}

/**
 * Centre disc Y from a shared progress MV (must be the same sprung unstick
 * as chrome so mid lerp and gate handoff never invent a centre lead).
 */
export function useCenterSlowYFromProgress(
  centerProgress: MotionValue<number>,
  reduceMotion: boolean | null
) {
  return useTransform(centerProgress, (c) => {
    if (reduceMotion) return "0vh";
    return `${-CENTER_TRAVEL_VH * c}vh`;
  });
}

/**
 * Centre disc only — mid travel on shared unstick progress.
 */
export function useCenterSlowY(
  scrollYProgress: MotionValue<number>,
  reduceMotion: boolean | null
) {
  const progress = useCenterSlowProgress(scrollYProgress, reduceMotion);
  return useCenterSlowYFromProgress(progress, reduceMotion);
}

/**
 * Innermost disc opacity — same unstick window + smoothstep as mid/outer
 * rings (EW-87). Pass the shared unstick MV so springs cannot diverge.
 */
export function useInnerFadeOpacityFromProgress(
  unstickProgress: MotionValue<number>,
  reduceMotion: boolean | null
) {
  return useTransform(unstickProgress, (t) => {
    if (reduceMotion) return 1;
    if (t <= MID_RING_FADE_START) return 1;
    if (t >= MID_RING_FADE_END) return 0;
    const u =
      (t - MID_RING_FADE_START) / (MID_RING_FADE_END - MID_RING_FADE_START);
    return 1 - u * u * (3 - 2 * u);
  });
}

/**
 * Innermost disc opacity from raw scroll (own spring). Prefer sharing
 * useUnstickProgress via useInnerFadeOpacityFromProgress at the stage.
 */
export function useInnerFadeOpacity(
  scrollYProgress: MotionValue<number>,
  reduceMotion: boolean | null
) {
  const progress = useCenterSlowProgress(scrollYProgress, reduceMotion);
  return useInnerFadeOpacityFromProgress(progress, reduceMotion);
}

/**
 * Mid-ring Y — lerp between nonsticky outermost (−OUTER_EXIT_VH × unstick)
 * and sticky-rising centre (−CENTER_TRAVEL_VH × shared unstick) at `frac`
 * (0 = outer, 1 = centre). Natural fracs: 1/3 and 2/3. No extra spring —
 * both ends must share the same sprung unstick MV.
 */
export function useMidRingBetweenY(
  unstickProgress: MotionValue<number>,
  centerProgress: MotionValue<number>,
  frac: number,
  reduceMotion: boolean | null
) {
  return useTransform([unstickProgress, centerProgress], (values) => {
    if (reduceMotion) return "0vh";
    const u = values[0] as number;
    const c = values[1] as number;
    const f = Math.min(1, Math.max(0, frac));
    const outer = -OUTER_EXIT_VH * u;
    const centre = -CENTER_TRAVEL_VH * c;
    return `${outer + f * (centre - outer)}vh`;
  });
}

/**
 * @deprecated use useMidRingBetweenY with MID_RING_FRAC_NEAR_CENTRE.
 * Pure scroll sample (no spring) — kept for call-site compat.
 */
export function useMidRingTrailY(
  scrollYProgress: MotionValue<number>,
  reduceMotion: boolean | null
) {
  return useTransform(scrollYProgress, (p) => {
    if (reduceMotion) return "0vh";
    return `${-midRingBetweenVhAt(p, 2 / 3)}vh`;
  });
}

/** Mid-ring opacity — fades out over unstick (same gate as chrome leave). */
export function useMidRingFadeOpacity(
  unstickProgress: MotionValue<number>,
  reduceMotion: boolean | null
) {
  return useTransform(unstickProgress, (t) => {
    if (reduceMotion) return 1;
    if (t <= MID_RING_FADE_START) return 1;
    if (t >= MID_RING_FADE_END) return 0;
    const u = (t - MID_RING_FADE_START) / (MID_RING_FADE_END - MID_RING_FADE_START);
    return 1 - u * u * (3 - 2 * u);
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

    let raf = 0;
    let resizeRaf = 0;
    let lastWritten = -1;
    let lastPhase = "";
    let lastOffscreen = "";
    // Cache layout boxes — reading offsetHeight/clientHeight every wheel
    // tick forces style recalc on mid Macs during the sticky runway.
    let stageH = stage.offsetHeight;
    let clientH = container.clientHeight;
    let scrollH = container.scrollHeight;

    const phaseFor = (next: number) =>
      next < SETTLE_AT
        ? "settle"
        : next < LINES_COMPLETE_AT
          ? "lines"
          : next <= UNSTICK_START
            ? "buffer"
            : next < PRE_EXPAND_START
              ? "unstick"
              : next < HUB_EXPAND_START
                ? "pre-expand"
                : next <= HUB_EXPAND_END
                  ? "hub-expand"
                  : next <= HUB_EXIT_END
                    ? "hub-exit"
                    : "done";

    const setOffscreen = (value: "true" | "false") => {
      if (value === lastOffscreen) return;
      lastOffscreen = value;
      stage.dataset.labOffscreen = value;
    };

    const measure = () => {
      const max = stageH - clientH || scrollH - clientH;
      // Past the runway: progress is frozen at 1. Skip DOM writes + motion
      // updates so impact/roadmap scroll is not paying for the lab stage.
      if (max > 0 && container.scrollTop >= max - 0.5) {
        if (progress.get() < 1) progress.set(1);
        if (lastWritten !== 1) {
          lastWritten = 1;
          stage.dataset.labScrollProgress = "1.0000";
        }
        if (lastPhase !== "done") {
          lastPhase = "done";
          stage.dataset.labScrollPhase = "done";
        }
        setOffscreen(
          container.scrollTop > max + clientH * 0.25 ? "true" : "false"
        );
        return;
      }

      const raw = max <= 0 ? 0 : container.scrollTop / max;
      const next = Math.min(1, Math.max(0, raw));
      if (Math.abs(next - progress.get()) > 0.00005) {
        progress.set(next);
      }
      // Attribute writes only when the displayed value actually changes —
      // unconditional dataset writes on every wheel tick caused layout thrash
      // through the post-lab sections (stats / roadmap / apply).
      const rounded = Number(next.toFixed(4));
      if (rounded !== lastWritten) {
        lastWritten = rounded;
        stage.dataset.labScrollProgress = next.toFixed(4);
      }
      const phase = phaseFor(next);
      if (phase !== lastPhase) {
        lastPhase = phase;
        stage.dataset.labScrollPhase = phase;
      }
      setOffscreen("false");
    };

    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        measure();
      });
    };

    const refreshBoxes = () => {
      stageH = stage.offsetHeight;
      clientH = container.clientHeight;
      scrollH = container.scrollHeight;
      measure();
    };

    const onResize = () => {
      if (resizeRaf) return;
      resizeRaf = requestAnimationFrame(() => {
        resizeRaf = 0;
        refreshBoxes();
      });
    };

    refreshBoxes();
    container.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      if (resizeRaf) cancelAnimationFrame(resizeRaf);
      container.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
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
        className="relative lab-scroll-stage"
        style={{ height: `${LAB_SCROLL_VH}vh` }}
      >
        {children}
      </div>
    </LabScrollContext.Provider>
  );
}
