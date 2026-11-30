"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { useRef } from "react";

import { BottomCirclesWash } from "./bottom-circles-wash";
import Button1 from "./button1";
import { useMarketingScrollSurface } from "./marketing-page-shell";

/**
 * Closing CTA after the impact numbers — one job, one headline, one action.
 * Concentric circles underlay (~2/5 peek) sits behind this section.
 */
export function LabApplyCta() {
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const scrollSurface = useMarketingScrollSurface();

  const { scrollYProgress } = useScroll({
    container: scrollSurface,
    target: sectionRef,
    // Full pass — "center center" froze mid-scroll and kept remapping Y.
    offset: ["start end", "end start"],
  });

  // Short enter settle then hold — no continuous scrub while reading.
  const y = useTransform(scrollYProgress, (p) =>
    Math.max(0, (1 - Math.min(1, Math.max(0, (p - 0.02) / 0.2))) * 24)
  );
  const opacity = useTransform(scrollYProgress, (p) =>
    Math.min(1, Math.max(0, (p - 0.01) / 0.16))
  )

  return (
    <section
      ref={sectionRef}
      id="apply"
      aria-label="Apply to work with us"
      className="relative z-[3] overflow-hidden px-6 pb-28 pt-20 sm:px-10 sm:pb-36 sm:pt-28 lg:px-16"
    >
      {/* Circles underlay — ~2/5 peek behind Apply; not its own section. */}
      <BottomCirclesWash />
      <motion.div
        className="relative z-[2] mx-auto flex max-w-[720px] flex-col items-start gap-6 sm:items-center sm:text-center"
        style={
          reduceMotion ? undefined : { y, opacity, translateZ: 0 }
        }
      >
        <h2 className="m-0 max-w-[18ch] text-[36px] font-medium leading-[1.05] tracking-[-0.04em] text-[#1c2430] sm:text-[48px] lg:text-[56px]">
          Apply to work with us
        </h2>
        <p className="m-0 max-w-[42ch] text-[16px] leading-relaxed tracking-[-0.01em] text-[#5a6b7d] sm:text-[17px]">
          Bring a living process. We’ll bring the lab - synthetic worlds, calibrated
          control, and a team that stays with the plant.
        </p>
        <div className="pt-2">
          <Button1
            theme="light"
            buttonText="Apply to work with us"
            buttonUrl="mailto:hello@evadapt.com?subject=Apply%20to%20work%20with%20us"
          />
        </div>
      </motion.div>
    </section>
  );
}
