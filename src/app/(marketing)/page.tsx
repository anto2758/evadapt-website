"use client";

import {
  motion,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";

import {
  CIRCLES_COVER_H,
  CIRCLES_DISPLAY_SCALE,
  ConcentricCirclesBackground,
  DISC_CY,
  FIELD_COLOR,
  HUB_DOWN_PX,
  HUB_VIEWPORT_FRAC,
  useSecondSmallestOverlayY,
  VIEW_H as CIRCLES_VIEW_H,
  VIEW_W as CIRCLES_VIEW_W,
} from "@/components/concentric-circles-background";
import LightRays from "@/components/light-rays";

import { LabMindMap } from "./_components/lab-mind-map";
import {
  LabScrollProvider,
  UNSTICK_START,
  useCompositionSettle,
  useCompositionUnstick,
  useLabScroll,
  useUnstickProgress,
} from "./_components/lab-scroll";
import { MarketingPageShell } from "./_components/marketing-page-shell";

/**
 * Settled sticky hub — mid-screen. Composition starts lower and rises here.
 * Layer top pins DISC_CY to the same hub Y as the mind-map.
 */
const SETTLE_HUB_FRAC = 0.5;
/** Start hub near lower first viewport (matches normal-scroll ref). */
const START_OFFSET_VH = (HUB_VIEWPORT_FRAC - SETTLE_HUB_FRAC) * 100;
const HUB_Y = `${SETTLE_HUB_FRAC * 100}dvh`;
const CIRCLES_LAYER_WIDTH = `calc(100dvh * ${CIRCLES_VIEW_W} / ${CIRCLES_COVER_H} * ${CIRCLES_DISPLAY_SCALE})`;
const CIRCLES_LAYER_HEIGHT = `calc(100dvh * ${CIRCLES_VIEW_H} / ${CIRCLES_COVER_H} * ${CIRCLES_DISPLAY_SCALE})`;
const CIRCLES_LAYER_TOP = `calc(${HUB_Y} - ${DISC_CY} * 100dvh / ${CIRCLES_COVER_H} * ${CIRCLES_DISPLAY_SCALE})`;

function StickyLabStage() {
  const { scrollYProgress } = useLabScroll();
  const reduceMotion = useReducedMotion();

  // Zoom only after the hard unstick gate — no scale drift while lines draw.
  const rawScale = useTransform(
    scrollYProgress,
    [0, UNSTICK_START, 1],
    [1, 1, 1.05]
  );
  const scale = useSpring(rawScale, { stiffness: 42, damping: 28, mass: 1.05 });

  // Normal scroll rise → mid sticky, then outer release after lines.
  const settleY = useCompositionSettle(
    scrollYProgress,
    reduceMotion,
    START_OFFSET_VH,
    HUB_DOWN_PX
  );
  const unstickProgress = useUnstickProgress(scrollYProgress, reduceMotion);
  const unstickY = useCompositionUnstick(unstickProgress);
  // Underbelly gradient locked to second-smallest ring trail (not full exit).
  const overlayTrailY = useSecondSmallestOverlayY(
    unstickProgress,
    reduceMotion
  );

  const circlesStyle = {
    top: CIRCLES_LAYER_TOP,
    width: CIRCLES_LAYER_WIDTH,
    height: CIRCLES_LAYER_HEIGHT,
  } as const;

  return (
    <div
      className="sticky top-0 h-dvh overflow-hidden [contain:paint]"
      style={{ backgroundColor: FIELD_COLOR }}
      data-lab-sticky-hold
    >
      {/* Whole composition rises with scroll, then hard-pins (0px) mid-screen. */}
      <motion.div
        className="absolute inset-0 lab-gpu-layer"
        data-lab-composition
        style={
          reduceMotion
            ? undefined
            : {
                y: settleY,
                scale,
                translateZ: 0,
                transformOrigin: `50% ${SETTLE_HUB_FRAC * 100}%`,
              }
        }
      >
        {/* Field wash stays pinned under releasing outer rings. */}
        <div
          className="pointer-events-none absolute left-1/2 z-0 -translate-x-1/2"
          style={circlesStyle}
        >
          <div className="absolute inset-0">
            <ConcentricCirclesBackground
              scrollYProgress={scrollYProgress}
              layer="field"
            />
          </div>
        </div>

        {/*
          2nd+3rd smallest rings trail lightly via unstickProgress.
          Light rays leave with full composition exit.
        */}
        <div
          className="pointer-events-none absolute left-1/2 z-0 -translate-x-1/2"
          style={circlesStyle}
        >
          <div className="absolute inset-0">
            <ConcentricCirclesBackground
              scrollYProgress={scrollYProgress}
              unstickProgress={unstickProgress}
              layer="outer"
            />
          </div>
        </div>
        <motion.div
          className="pointer-events-none absolute left-1/2 z-0 -translate-x-1/2 lab-gpu-layer"
          style={{
            ...circlesStyle,
            y: reduceMotion ? 0 : unstickY,
            translateZ: 0,
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1]"
          >
            <LightRays
              raysOrigin="top-center"
              raysColor="#C8D4E4"
              lightMode
              followMouse
              mouseInfluence={0.05}
              intensity={0.35}
              opacity={0.22}
              glow={0.25}
              haze={0.12}
              lightSpread={0.65}
              rayLength={2.2}
              rayDensity={0.85}
              raysSpeed={0.55}
              cursorShadow={false}
              clickPulse={false}
              pulsating={false}
            />
          </div>
        </motion.div>

        {/*
          Gradient overlay trails with the second-smallest circle — same
          delay/factor as ring index 2, not the full −100vh exit.
        */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 z-[1] -translate-x-1/2 lab-gpu-layer"
          style={{
            ...circlesStyle,
            y: reduceMotion ? 0 : overlayTrailY,
            translateZ: 0,
            background: `linear-gradient(180deg, transparent 58%, ${FIELD_COLOR} 78%, ${FIELD_COLOR} 100%)`,
          }}
        />

        {/* Innermost disc — stays sticky with black hub after settle. */}
        <div
          className="pointer-events-none absolute left-1/2 z-[1] -translate-x-1/2"
          style={circlesStyle}
        >
          <div className="absolute inset-0">
            <ConcentricCirclesBackground
              scrollYProgress={scrollYProgress}
              layer="inner"
            />
          </div>
        </div>

        {/* Mind-map: black hub on innermost disc center. */}
        <main className="pointer-events-none relative z-[2] h-full">
          <section className="relative h-full px-3 text-center sm:px-6 lg:px-8">
            <LabMindMap
              unstickY={unstickY}
              unstickProgress={unstickProgress}
            />
          </section>
        </main>
      </motion.div>

      {/*
        Hero stays sticky with the viewport while lines draw — outside the
        settle-rise layer so it never rides onto the hub. Scroll only advances
        stroke progress until lines + buffer; then unstickY releases it.
      */}
      <motion.h1
        data-marketing-hero
        className="pointer-events-auto absolute inset-x-4 top-[92px] z-[5] mx-auto max-w-[16ch] text-center text-[48px] font-medium leading-[0.94] tracking-[-0.055em] text-[#1c2430] sm:inset-x-8 sm:top-[104px] sm:max-w-[14ch] sm:text-[72px] lg:inset-x-10 lg:top-[112px] lg:text-[92px] lab-gpu-layer"
        style={reduceMotion ? undefined : { y: unstickY, translateZ: 0 }}
      >
        <span
          className="italic tracking-normal"
          style={{
            fontFamily: "var(--font-lora)",
            fontStyle: "italic",
            color: "#1a4f8c",
          }}
        >
          Evadapt
        </span>{" "}
        <span
          style={{
            backgroundImage:
              "linear-gradient(175deg, #171c24 0%, #3a4656 52%, #627388 100%)",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
          }}
        >
          Adaptive control for living processes.
        </span>
      </motion.h1>
    </div>
  );
}

export default function MarketingPage() {
  return (
    <MarketingPageShell>
      <LabScrollProvider>
        <StickyLabStage />
      </LabScrollProvider>
    </MarketingPageShell>
  );
}
