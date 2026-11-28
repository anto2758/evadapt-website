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
  VIEW_H as CIRCLES_VIEW_H,
  VIEW_W as CIRCLES_VIEW_W,
} from "@/components/concentric-circles-background";
import LightRays from "@/components/light-rays";

import { LabMindMap } from "./_components/lab-mind-map";
import {
  LabScrollProvider,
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

  // Slight zoom of the whole composition (rings + map + hub), hub-anchored.
  const rawScale = useTransform(scrollYProgress, [0, 0.55, 1], [1, 1.035, 1.05]);
  const scale = useSpring(rawScale, { stiffness: 60, damping: 20, mass: 0.9 });

  // Normal scroll rise → mid sticky, then outer release after lines.
  const settleY = useCompositionSettle(
    scrollYProgress,
    reduceMotion,
    START_OFFSET_VH,
    HUB_DOWN_PX
  );
  const unstickProgress = useUnstickProgress(scrollYProgress, reduceMotion);
  const unstickY = useCompositionUnstick(scrollYProgress, reduceMotion);

  const circlesStyle = {
    top: CIRCLES_LAYER_TOP,
    width: CIRCLES_LAYER_WIDTH,
    height: CIRCLES_LAYER_HEIGHT,
  } as const;

  return (
    <div
      className="sticky top-0 h-dvh overflow-hidden [contain:paint]"
      style={{ backgroundColor: FIELD_COLOR }}
    >
      {/* Whole composition rises with scroll, then center holds mid-screen. */}
      <motion.div
        className="absolute inset-0 lab-gpu-layer"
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
          Light + underbelly fade leave with the outer composition.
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
          {/*
            One overlay only: starts just below disc center so the first viewport
            (hub + upper rings) stays clear; solid lower to hide underbelly arcs.
          */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[2]"
            style={{
              background: `linear-gradient(180deg, transparent 58%, ${FIELD_COLOR} 78%, ${FIELD_COLOR} 100%)`,
            }}
          />
        </motion.div>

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

        {/* Hero + mind-map: black hub on innermost disc center. */}
        <main className="pointer-events-none relative z-[2] h-full">
          <section className="relative h-full px-3 text-center sm:px-6 lg:px-8">
            <motion.h1
              className="pointer-events-auto absolute inset-x-3 top-[132px] z-[3] mx-auto max-w-[22ch] text-[32px] font-medium leading-[0.98] tracking-[-0.055em] text-[#1c2430] sm:inset-x-6 sm:top-[148px] sm:text-[44px] lg:inset-x-8 lg:top-[160px] lg:text-[54px] lab-gpu-layer"
              style={
                reduceMotion ? undefined : { y: unstickY, translateZ: 0 }
              }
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
                ML Lab exploration.
              </span>
            </motion.h1>

            <LabMindMap
              unstickY={unstickY}
              unstickProgress={unstickProgress}
            />
          </section>
        </main>
      </motion.div>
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
