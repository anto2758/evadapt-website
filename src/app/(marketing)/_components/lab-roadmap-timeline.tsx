"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import { useRef } from "react";

import { useMarketingScrollSurface } from "./marketing-page-shell";

const PHASES = [
  {
    index: "01",
    when: "Current · Nov 2026",
    title: "Simulation prototype",
    support: "Testing the prototype in simulation.",
    current: true,
  },
  {
    index: "02",
    when: "Next · Q1 2027",
    title: "Lab validation",
    support: "Fault recovery in real lab fermenters.",
    current: false,
  },
  {
    index: "03",
    when: "Then · Q2 2027",
    title: "Pilot tanks",
    support: "Two runs on 20–30 L tanks.",
    current: false,
  },
  {
    index: "04",
    when: "Later · Q3 2027",
    title: "First plant pilot",
    support: "Paid pilot in a Danish fermentation plant.",
    current: false,
  },
] as const;

/**
 * Roadmap under impact stats. Hierarchy only — site type, muted field,
 * stem + node chrome (not the orange/dotted ref UI).
 */
export function LabRoadmapTimeline() {
  const reduceMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement | null>(null);
  const scrollSurface = useMarketingScrollSurface();

  const { scrollYProgress } = useScroll({
    container: scrollSurface,
    target: sectionRef,
    offset: ["start end", "center center"],
  });

  const y = useTransform(scrollYProgress, [0, 1], [36, 0]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [0, 1]);

  return (
    <section
      ref={sectionRef}
      id="roadmap"
      aria-label="Roadmap"
      className="relative z-[3] px-6 py-24 sm:px-10 sm:py-32 lg:px-16 lg:py-36"
    >
      <motion.div
        className="mx-auto max-w-[1100px]"
        style={reduceMotion ? undefined : { y, opacity, translateZ: 0 }}
      >
        <p className="m-0 mb-10 text-[11px] font-medium uppercase tracking-[0.08em] text-[#7a8a9c] sm:mb-14">
          Roadmap
        </p>

        {/* Desktop: stem track + four phases */}
        <div className="relative hidden md:block">
          {/* Stem from first node centre → last (grid-cols-4 gap-8). */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[7px] top-[7px] z-0 h-px bg-[#a8b8c9]/70"
            style={{ width: "calc(75% + 0.75 * 2rem - 7px)" }}
          />
          <ol className="relative z-[1] m-0 grid list-none grid-cols-4 gap-8 p-0">
            {PHASES.map((phase) => (
              <li key={phase.index} className="flex flex-col gap-4">
                <span
                  aria-hidden="true"
                  className={
                    phase.current
                      ? "mb-1 block h-3.5 w-3.5 rounded-full bg-[#1c2430]"
                      : "mb-1 block h-3.5 w-3.5 rounded-full border-[1.5px] border-[#1c2430] bg-[#FAFCFE]"
                  }
                />
                <p className="m-0 text-[11px] font-medium uppercase tracking-[0.08em] text-[#7a8a9c]">
                  {phase.index} · {phase.when}
                </p>
                <h3
                  className={
                    phase.current
                      ? "m-0 text-[22px] font-medium tracking-[-0.03em] text-[#1c2430] sm:text-[24px]"
                      : "m-0 text-[22px] font-medium tracking-[-0.03em] text-[#2a3442] sm:text-[24px]"
                  }
                >
                  {phase.title}
                </h3>
                <p className="m-0 max-w-[28ch] text-[14px] leading-relaxed tracking-[-0.01em] text-[#5a6b7d]">
                  {phase.support}
                </p>
              </li>
            ))}
          </ol>
        </div>

        {/* Mobile: vertical stem */}
        <ol className="m-0 flex list-none flex-col p-0 md:hidden">
          {PHASES.map((phase, i) => (
            <li key={phase.index} className="relative flex gap-4 pb-10 last:pb-0">
              <div className="relative flex w-3.5 shrink-0 flex-col items-center self-stretch">
                <span
                  aria-hidden="true"
                  className={
                    phase.current
                      ? "z-[1] block h-3.5 w-3.5 shrink-0 rounded-full bg-[#1c2430]"
                      : "z-[1] block h-3.5 w-3.5 shrink-0 rounded-full border-[1.5px] border-[#1c2430] bg-[#FAFCFE]"
                  }
                />
                {i < PHASES.length - 1 ? (
                  <span
                    aria-hidden="true"
                    className="mt-0 w-[1.5px] flex-1 rounded-full bg-[#a8b8c9]"
                  />
                ) : null}
              </div>
              <div className="flex flex-col gap-2 pb-2">
                <p className="m-0 text-[11px] font-medium uppercase tracking-[0.08em] text-[#7a8a9c]">
                  {phase.index} · {phase.when}
                </p>
                <h3 className="m-0 text-[20px] font-medium tracking-[-0.03em] text-[#1c2430]">
                  {phase.title}
                </h3>
                <p className="m-0 max-w-[36ch] text-[14px] leading-relaxed tracking-[-0.01em] text-[#5a6b7d]">
                  {phase.support}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </motion.div>
    </section>
  );
}
