"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { useRef } from "react";

import { useMarketingScrollSurface } from "./marketing-page-shell";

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
 */
export function LabImpactStats() {
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const scrollSurface = useMarketingScrollSurface();

  const { scrollYProgress } = useScroll({
    container: scrollSurface,
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const y = useTransform(scrollYProgress, [0.1, 0.45], [36, 0]);
  const opacity = useTransform(scrollYProgress, [0.08, 0.35], [0, 1]);
  const numberY = useTransform(scrollYProgress, [0.15, 0.55], [28, 0]);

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
          <motion.div
            key={stat.label}
            className="flex max-w-[28rem] flex-col gap-3"
            style={reduceMotion ? undefined : { y: numberY, translateZ: 0 }}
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
          </motion.div>
        ))}
      </motion.div>
    </section>
  );
}
