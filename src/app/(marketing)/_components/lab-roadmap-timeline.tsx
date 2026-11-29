"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useRef } from "react";

import { useMarketingScrollSurface } from "./marketing-page-shell";

/**
 * Exact layered face shadow from `.lab-map-card--dark .lab-map-card-face`
 * (hub dark squares). Inline — Tailwind comma-shadows get stripped.
 */
const DARK_FACE_SHADOW = [
  "0 2px 4px rgba(0, 0, 0, 0.15)",
  "0 10px 20px rgba(0, 0, 0, 0.08)",
  "0 4px 6px rgba(0, 0, 0, 0.16)",
  "0 1px 2px rgba(0, 0, 0, 0.2)",
  "0 20px 40px rgba(0, 0, 0, 0.06)",
  "0 0.5px 1px rgba(0, 0, 0, 0.25)",
].join(", ");

/** Outer chrome / stem track — same family as `.lab-map-card-shell`. */
const CHROME_SHADOW = [
  "0 0.5px 1px rgba(0, 0, 0, 0.02)",
  "0 2.5px 5px rgba(0, 0, 0, 0.04)",
  "0 1px 1.5px rgba(0, 0, 0, 0.04)",
  "0 0.25px 0.5px rgba(0, 0, 0, 0.05)",
  "0 5px 10px rgba(0, 0, 0, 0.03)",
].join(", ");

/** Junction-node chrome from the mind map. */
const NODE_CHROME_SHADOW =
  "0 1px 0 rgba(255, 255, 255, 0.9) inset, 0 4px 10px rgba(70, 100, 140, 0.08), 0 1px 2px rgba(40, 60, 90, 0.04)";

const PHASES = [
  {
    index: "01",
    when: "Nov 2026",
    title: "Simulation prototype",
    support: "In simulation.",
    current: true,
  },
  {
    index: "02",
    when: "Q1 2027",
    title: "Lab validation",
    support: "Faults in real fermenters.",
    current: false,
  },
  {
    index: "03",
    when: "Q2 2027",
    title: "Pilot tanks",
    support: "Two 20–30 L runs.",
    current: false,
  },
  {
    index: "04",
    when: "Q3 2027",
    title: "First plant pilot",
    support: "Paid Danish plant pilot.",
    current: false,
  },
] as const;

function TimelineNode({
  current,
  scale,
}: {
  current: boolean;
  scale?: MotionValue<number>;
}) {
  // Current = hub dark square (white chrome + #202020 face + face shadow).
  // Later = junction chrome node with centre peg.
  if (current) {
    return (
      <motion.span
        aria-hidden="true"
        style={
          scale
            ? { scale, boxShadow: CHROME_SHADOW }
            : { boxShadow: CHROME_SHADOW }
        }
        className="relative z-[2] flex h-8 w-8 items-center justify-center rounded-[10px] bg-white p-[3px]"
      >
        <span
          className="flex h-full w-full items-center justify-center rounded-[7px] bg-[#202020]"
          style={{ boxShadow: DARK_FACE_SHADOW }}
        >
          <span className="block h-1.5 w-1.5 rounded-full bg-white/90" />
        </span>
      </motion.span>
    );
  }

  return (
    <motion.span
      aria-hidden="true"
      style={
        scale
          ? { scale, boxShadow: NODE_CHROME_SHADOW }
          : { boxShadow: NODE_CHROME_SHADOW }
      }
      className="relative z-[2] flex h-8 w-8 items-center justify-center rounded-[10px] border border-white/95 bg-[#FDFDFD]"
    >
      <span className="block h-2 w-2 rounded-full bg-[#1c2430]/70" />
    </motion.span>
  );
}

/**
 * Roadmap under impact stats. Mind-map stem/node language + dark-face
 * shadows; quiet sentence-case labels; hierarchy only from the trim ref.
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
  // Progress fill settles at ~1/8 (through the current node).
  const stemDraw = useTransform(scrollYProgress, [0.2, 0.75], [0.04, 0.14]);
  const nodeScale = useTransform(scrollYProgress, [0.2, 0.55], [0.78, 1]);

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
        <p className="m-0 mb-14 text-[13px] font-medium tracking-[-0.01em] text-[#7a8a9c] sm:mb-16">
          Roadmap
        </p>

        {/* Desktop: stem track + four phase nodes */}
        <div className="relative hidden md:block">
          {/* Stem track — chrome bar through node centres, not a hairline. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[16px] right-[16px] top-[13px] z-0 h-[5px] overflow-hidden rounded-full bg-gradient-to-b from-[#e8eef5] to-[#d5deea]"
            style={{ boxShadow: CHROME_SHADOW }}
          >
            <motion.div
              className="h-full origin-left rounded-full bg-[#202020]"
              style={
                reduceMotion
                  ? { scaleX: 0.14, boxShadow: DARK_FACE_SHADOW }
                  : {
                      scaleX: stemDraw,
                      boxShadow: DARK_FACE_SHADOW,
                      translateZ: 0,
                    }
              }
            />
          </div>

          <ol className="relative z-[1] m-0 grid list-none grid-cols-4 gap-8 p-0">
            {PHASES.map((phase) => (
              <li key={phase.index} className="flex flex-col gap-6">
                <TimelineNode
                  current={phase.current}
                  scale={reduceMotion ? undefined : nodeScale}
                />
                <div className="flex flex-col gap-2.5">
                  <p className="m-0 text-[12px] font-medium tracking-[-0.01em] text-[#7a8a9c]">
                    <span className="tabular-nums text-[#5a6b7d]">
                      {phase.index}
                    </span>
                    <span className="mx-1.5 text-[#b0bcc9]">·</span>
                    {phase.when}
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
                  <p className="m-0 max-w-[24ch] text-[14px] leading-relaxed tracking-[-0.01em] text-[#5a6b7d]">
                    {phase.support}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Mobile: vertical stem */}
        <ol className="m-0 flex list-none flex-col p-0 md:hidden">
          {PHASES.map((phase, i) => (
            <li key={phase.index} className="relative flex gap-5 pb-11 last:pb-0">
              <div className="relative flex w-8 shrink-0 flex-col items-center self-stretch">
                <TimelineNode current={phase.current} />
                {i < PHASES.length - 1 ? (
                  <span
                    aria-hidden="true"
                    className="mt-2 w-[5px] flex-1 overflow-hidden rounded-full bg-gradient-to-b from-[#e8eef5] to-[#d5deea]"
                    style={{ boxShadow: CHROME_SHADOW }}
                  >
                    {phase.current ? (
                      <span
                        className="block h-full w-full rounded-full bg-[#202020]"
                        style={{ boxShadow: DARK_FACE_SHADOW }}
                      />
                    ) : null}
                  </span>
                ) : null}
              </div>
              <div className="flex flex-col gap-2 pb-1 pt-1">
                <p className="m-0 text-[12px] font-medium tracking-[-0.01em] text-[#7a8a9c]">
                  <span className="tabular-nums text-[#5a6b7d]">
                    {phase.index}
                  </span>
                  <span className="mx-1.5 text-[#b0bcc9]">·</span>
                  {phase.when}
                </p>
                <h3 className="m-0 text-[20px] font-medium tracking-[-0.03em] text-[#1c2430]">
                  {phase.title}
                </h3>
                <p className="m-0 max-w-[32ch] text-[14px] leading-relaxed tracking-[-0.01em] text-[#5a6b7d]">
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
