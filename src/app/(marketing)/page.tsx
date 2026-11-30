"use client";

import { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
} from "framer-motion";

import {
  CIRCLES_COVER_H,
  CIRCLES_DISPLAY_SCALE,
  ConcentricCirclesBackground,
  DISC_CY,
  FIELD_COLOR,
  VIEW_H as CIRCLES_VIEW_H,
  VIEW_W as CIRCLES_VIEW_W,
} from "@/components/concentric-circles-background";
import LightRays from "@/components/light-rays";

import { LabApplyCta } from "./_components/lab-apply-cta";
import { LabImpactStats } from "./_components/lab-impact-stats";
import { LabMindMap } from "./_components/lab-mind-map";
import { LabRoadmapTimeline } from "./_components/lab-roadmap-timeline";
import {
  LabScrollProvider,
  MID_RING_FRAC_NEAR_CENTRE,
  MID_RING_FRAC_NEAR_OUTER,
  MID_RING_FRAC_UNDERBELLY,
  SETTLE_HUB_FRAC,
  SETTLE_RISE_PX,
  SETTLE_RISE_VH,
  useCenterSlowYFromProgress,
  useCompositionSettle,
  useCompositionUnstick,
  useLabScroll,
  useMidRingBetweenY,
  useMidRingFadeOpacity,
  useUnstickProgress,
} from "./_components/lab-scroll";
import { MarketingPageShell } from "./_components/marketing-page-shell";
import { SiteFooter } from "./_components/site-footer";

/**
 * Sticky-hold hub stays LOW (SETTLE_HUB_FRAC ≈ 0.72), matching the pre-gate
 * calm hero. Resting is only SETTLE_RISE_VH further down; first scroll does a
 * tiny rise, then hard-pin while lines draw. Never mid-screen 0.5.
 */
const HUB_Y = `${SETTLE_HUB_FRAC * 100}dvh`;
const CIRCLES_LAYER_WIDTH = `calc(100dvh * ${CIRCLES_VIEW_W} / ${CIRCLES_COVER_H} * ${CIRCLES_DISPLAY_SCALE})`;
const CIRCLES_LAYER_HEIGHT = `calc(100dvh * ${CIRCLES_VIEW_H} / ${CIRCLES_COVER_H} * ${CIRCLES_DISPLAY_SCALE})`;
const CIRCLES_LAYER_TOP = `calc(${HUB_Y} - ${DISC_CY} * 100dvh / ${CIRCLES_COVER_H} * ${CIRCLES_DISPLAY_SCALE})`;

/** Unmount WebGL rays once chrome has mostly left — stops RAF during deep scroll. */
const RAYS_OFF_AT = 0.55;

function StickyLabStage() {
  const { scrollYProgress } = useLabScroll();
  const reduceMotion = useReducedMotion();

  // Resting lower → tiny rise → low sticky pin → release after buffer.
  // All leave motion is f(scroll); Framer only light-smooths (no heavy springs).
  const settleY = useCompositionSettle(
    scrollYProgress,
    reduceMotion,
    SETTLE_RISE_VH,
    SETTLE_RISE_PX
  );
  const unstickProgress = useUnstickProgress(scrollYProgress, reduceMotion);
  const unstickY = useCompositionUnstick(unstickProgress);
  // Centre disc — same sprung unstick as chrome (shared smoothstep handoff).
  // Smaller CENTER_TRAVEL_VH parks mid while chrome leaves; no race at gate.
  const centerSlowY = useCenterSlowYFromProgress(
    unstickProgress,
    reduceMotion
  );
  // Mid rings: lerp outer↔centre on the SAME unstick MV (both ends identical).
  const midRing1Y = useMidRingBetweenY(
    unstickProgress,
    unstickProgress,
    MID_RING_FRAC_NEAR_OUTER,
    reduceMotion
  );
  const midRing2Y = useMidRingBetweenY(
    unstickProgress,
    unstickProgress,
    MID_RING_FRAC_NEAR_CENTRE,
    reduceMotion
  );
  const midUnderbellyY = useMidRingBetweenY(
    unstickProgress,
    unstickProgress,
    MID_RING_FRAC_UNDERBELLY,
    reduceMotion
  );
  // Outer + mid + innermost share one exit-fade MV (same time + pace).
  const midRingOpacity = useMidRingFadeOpacity(unstickProgress, reduceMotion);

  const [raysOn, setRaysOn] = useState(true);
  const exitingRingsRef = useRef<HTMLDivElement | null>(null);
  useMotionValueEvent(unstickProgress, "change", (u) => {
    const next = u < RAYS_OFF_AT;
    setRaysOn((on) => (on === next ? on : next));
  });
  useEffect(() => {
    setRaysOn(unstickProgress.get() < RAYS_OFF_AT);
  }, [unstickProgress]);

  // When exit-fade hits ~0, skip painting SVG ring filters (invisible cost).
  useMotionValueEvent(midRingOpacity, "change", (o) => {
    const el = exitingRingsRef.current;
    if (!el) return;
    const next = o < 0.02 ? "true" : "false";
    if (el.dataset.labPaintSkip === next) return;
    el.dataset.labPaintSkip = next;
  });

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
      {/*
        Title + hub share settleY: progress=0 is the calm lower resting layout
        (NOT end-of-settle under the nav). First scroll rises SETTLE_RISE_VH,
        then this layer hard-pins at 0px while lines draw.
        Scale stays 1 — no elastic zoom after the gate.
      */}
      <motion.div
        className="absolute inset-0 lab-gpu-root lab-gpu-layer"
        data-lab-composition
        style={
          reduceMotion
            ? undefined
            : {
                y: settleY,
                translateZ: 0,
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
          Exit-fading rings share one paint-skip host so SVG feGaussianBlur
          filters stop once opacity hits ~0 (same fade curve, no retune).
        */}
        <div
          ref={exitingRingsRef}
          className="pointer-events-none absolute inset-0"
          data-lab-paint-skip="false"
        >
        {/*
          Outermost ring leaves with chrome (unstick) and fades on the same
          opacity curve as mid rings — sharp at rest, soft only while exiting.
        */}
        <motion.div
          className="pointer-events-none absolute left-1/2 z-0 -translate-x-1/2 lab-gpu-layer"
          data-lab-outer-rings
          style={{
            ...circlesStyle,
            y: reduceMotion ? 0 : unstickY,
            opacity: reduceMotion ? 1 : midRingOpacity,
            translateZ: 0,
          }}
        >
          <div className="absolute inset-0">
            <ConcentricCirclesBackground
              scrollYProgress={scrollYProgress}
              layer="outer"
            />
          </div>
        </motion.div>
        {raysOn ? (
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
        ) : null}

        {/*
          2nd+3rd smallest rings — Y = lerp(outer unstick, sticky centre)
          at natural fractions 1/3 and 2/3. Always between those two ends.
        */}
        <motion.div
          className="pointer-events-none absolute left-1/2 z-[1] -translate-x-1/2 lab-gpu-layer"
          style={{
            ...circlesStyle,
            y: reduceMotion ? 0 : midRing1Y,
            opacity: reduceMotion ? 1 : midRingOpacity,
            translateZ: 0,
          }}
        >
          <div className="absolute inset-0">
            <ConcentricCirclesBackground
              scrollYProgress={scrollYProgress}
              layer="mid-1"
            />
          </div>
        </motion.div>
        <motion.div
          className="pointer-events-none absolute left-1/2 z-[1] -translate-x-1/2 lab-gpu-layer"
          style={{
            ...circlesStyle,
            y: reduceMotion ? 0 : midRing2Y,
            opacity: reduceMotion ? 1 : midRingOpacity,
            translateZ: 0,
          }}
        >
          <div className="absolute inset-0">
            <ConcentricCirclesBackground
              scrollYProgress={scrollYProgress}
              layer="mid-2"
            />
          </div>
        </motion.div>

        {/* Underbelly wash at the outer↔centre midpoint. */}
        <motion.div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 z-[1] -translate-x-1/2 lab-gpu-layer"
          style={{
            ...circlesStyle,
            y: reduceMotion ? 0 : midUnderbellyY,
            opacity: reduceMotion ? 1 : midRingOpacity,
            translateZ: 0,
            background: `linear-gradient(180deg, transparent 58%, ${FIELD_COLOR} 78%, ${FIELD_COLOR} 100%)`,
          }}
        />

        {/*
          Innermost disc — shared unstick Y (smaller travel → mid park).
          Opacity = same midRingOpacity as outer/mid rings (EW-87).
        */}
        <motion.div
          className="pointer-events-none absolute left-1/2 z-[1] -translate-x-1/2 lab-gpu-layer"
          data-lab-inner-ring
          style={{
            ...circlesStyle,
            y: reduceMotion ? 0 : centerSlowY,
            opacity: reduceMotion ? 1 : midRingOpacity,
            translateZ: 0,
          }}
        >
          <div className="absolute inset-0">
            <ConcentricCirclesBackground
              scrollYProgress={scrollYProgress}
              layer="inner"
            />
          </div>
        </motion.div>

                </div>

{/*
          Hero rides settleY with the low composition: resting sits in the
          calm lower hero band (air under nav, hub/cards lower). Tiny rise
          then sticky hold; leaves only with unstickY after lines + buffer.
          Entrance is nested so translate+fade never fights unstickY.
        */}
        <motion.h1
          data-marketing-hero
          // TITLE_CARDS_EXTRA_UP_PX (60): keep these calcs in sync — Tailwind
          // needs static class strings.
          className="pointer-events-auto absolute inset-x-4 top-[calc(14vh-60px)] z-[5] mx-auto max-w-[16ch] text-center text-[42px] font-medium leading-[0.94] tracking-[-0.055em] text-[#1c2430] sm:inset-x-8 sm:top-[calc(13vh-60px)] sm:max-w-[14ch] sm:text-[64px] lg:inset-x-10 lg:top-[calc(12vh-60px)] lg:text-[80px] lab-gpu-layer"
          style={reduceMotion ? undefined : { y: unstickY, translateZ: 0 }}
        >
          <motion.span
            className="block"
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              delay: 0.38,
              duration: 0.9,
              ease: [0.22, 1, 0.36, 1],
            }}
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
          </motion.span>
        </motion.h1>

        {/* Mind-map: black hub on innermost disc center. */}
        <main className="pointer-events-none relative z-[2] h-full">
          <section className="relative h-full px-3 text-center sm:px-6 lg:px-8">
            <LabMindMap
              unstickY={unstickY}
              unstickProgress={unstickProgress}
              centerSlowY={centerSlowY}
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
      {/* After sticky lab runway: impact → roadmap → apply (circles underlay) → footer. */}
      <LabImpactStats />
      <LabRoadmapTimeline />
      <LabApplyCta />
      <SiteFooter />
    </MarketingPageShell>
  );
}
