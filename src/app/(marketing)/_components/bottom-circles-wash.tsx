"use client";

import { useMotionValue } from "framer-motion";

import {
  CIRCLES_COVER_H,
  CIRCLES_DISPLAY_SCALE,
  ConcentricCirclesBackground,
  VIEW_H as CIRCLES_VIEW_H,
  VIEW_W as CIRCLES_VIEW_W,
} from "@/components/concentric-circles-background";

/**
 * Same sizing language as the hero rings in page.tsx.
 * Peek shows ~2/5 of the stack; 3/5 sits below the clip.
 */
const LAYER_W = `calc(100dvh * ${CIRCLES_VIEW_W} / ${CIRCLES_COVER_H} * ${CIRCLES_DISPLAY_SCALE})`;
const LAYER_H = `calc(100dvh * ${CIRCLES_VIEW_H} / ${CIRCLES_COVER_H} * ${CIRCLES_DISPLAY_SCALE})`;
/** Visible poke-up fraction of the circles layer. */
const PEEK_FRAC = 0.4;

/**
 * Concentric wash underlay for the Apply CTA — absolute, no own
 * document-flow section. Clipped so only the upper ~2/5 peeks behind content.
 */
export function BottomCirclesWash() {
  // Frozen progress — decorative, not scroll-driven.
  const scrollYProgress = useMotionValue(0);

  return (
    <div
      className="pointer-events-none absolute inset-x-0 bottom-0 z-0 w-full overflow-hidden"
      style={{ height: `calc(${LAYER_H} * ${PEEK_FRAC})` }}
      aria-hidden="true"
    >
      <div
        className="absolute left-1/2 -translate-x-1/2"
        style={{
          width: LAYER_W,
          height: LAYER_H,
          // Sink 3/5 of the layer below the clip — 2/5 peeks up.
          bottom: `calc(${LAYER_H} * -${1 - PEEK_FRAC})`,
        }}
      >
        <div className="absolute inset-0">
          <ConcentricCirclesBackground
            scrollYProgress={scrollYProgress}
            layer="all"
          />
        </div>
      </div>
    </div>
  );
}
