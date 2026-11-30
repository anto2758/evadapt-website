"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { useRef } from "react";

import { useMarketingScrollSurface } from "./marketing-page-shell";

/**
 * Same light Framer smooth as lab sticky runway — high stiffness / damping,
 * low mass. Motion stays f(scroll); spring only softens wheel jitter.
 */
const LIGHT_SMOOTH = { stiffness: 380, damping: 44, mass: 0.3 } as const;

/** Smoothstep — continuous velocity into both ends (no hard clamp snap). */
function smooth01(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
}

const STATS = [
  {
    value: "40%",
    label: "fewer wasted batches",
    support: "Catch drift early so failed runs never leave the gate.",
  },
  {
    value: "2.3×",
    label: "yield on calibrated lines",
    support: "Keep every reading true to the plant — then compound it.",
  },
] as const;

/**
 * Post–hub-expand impact strip. Large figures scrub in with scroll;
 * subtle Framer rise/fade — not a dashboard of cards.
 *
 * Continuous soft scrub across the full section pass (no early plateau,
 * no nested competing Y transforms).
 */
export function LabImpactStats() {
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const scrollSurface = useMarketingScrollSurface();

  const { scrollYProgress } = useScroll({
    container: scrollSurface,
    target: sectionRef,
    // Full section pass — freeze-at-center was a hard mid-scroll gate.
    offset: ["start end", "end start"],
  });

  const progress = useSpring(scrollYProgress, LIGHT_SMOOTH);

  const y = useTransform(progress, (p) => (1 - smooth01((p - 0.06) / 0.5)) * 28);
  const opacity = useTransform(progress, (p) => smooth01((p - 0.03) / 0.42));

  return (
    <section
      ref={sectionRef}
      id="impact"
      aria-label="Impact"
      className="relative z-[3] px-6 py-28 sm:px-10 sm:py-36 lg:px-16 lg:py-40"
    >
      <motion.div
        className="mx-auto flex max-w-[1100px] flex-col gap-16 md:flex-row md:items-end md:justify-between md:gap-10"
        style={
          reduceMotion
            ? undefined
            : { y, opacity, translateZ: 0 }
        }
      >
        {STATS.map((stat) => (
          <div
            key={stat.label}
            className="flex max-w-[28rem] flex-col gap-3"
          >
            <p
              className="m-0 text-[72px] font-medium leading-[0.9] tracking-[-0.05em] text-[#1c2430] sm:text-[96px] lg:text-[112px]"
              style={{ fontFamily: "var(--font-lora)", fontStyle: "italic" }}
            >
              {stat.value}
            </p>
            <p className="m-0 text-[22px] font-medium tracking-[-0.03em] text-[#1c2430] sm:text-[26px]">
              {stat.label}
            </p>
            <p className="m-0 max-w-[34ch] text-[15px] leading-relaxed tracking-[-0.01em] text-[#5a6b7d]">
              {stat.support}
            </p>
          </div>
        ))}
      </motion.div>
    </section>
  );
}
