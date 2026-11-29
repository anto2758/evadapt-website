"use client";

import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useRef } from "react";

import { BottomCirclesWash } from "./bottom-circles-wash";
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

/** Soft rail lift — matches mind-map connector atmosphere. */
const STEM_RAIL_SHADOW =
  "0 1px 0 rgba(255, 255, 255, 0.85) inset, 0 4px 12px rgba(70, 100, 140, 0.08), 0 1px 2px rgba(40, 60, 90, 0.04)";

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

/**
 * Mini lab-map chrome tile.
 * Current = white shell + #202020 face (dark site chrome shadows).
 * Later = white shell + #ECECEC face (light map card).
 */
function TimelineNode({
  current,
  scale,
}: {
  current: boolean;
  scale?: MotionValue<number>;
}) {
  return (
    <motion.span
      aria-hidden="true"
      style={
        scale
          ? { scale, boxShadow: CHROME_SHADOW }
          : { boxShadow: CHROME_SHADOW }
      }
      className="relative z-[2] block h-11 w-11 shrink-0 rounded-[12px] p-[3px]"
    >
      {/* Shell — same gradient rim as `.lab-map-card-shell` */}
      <span
        className="absolute inset-0 rounded-[12px]"
        style={{
          background: current
            ? "linear-gradient(#ffffff, #ffffff) padding-box, linear-gradient(180deg, #f5f5f5 0%, #eaeaea 100%) border-box"
            : "linear-gradient(#fafafb, #fafafb) padding-box, linear-gradient(180deg, #f5f5f5 0%, #eaeaea 100%) border-box",
          border: "1px solid transparent",
          boxShadow: CHROME_SHADOW,
        }}
      />
      <span
        className="relative flex h-full w-full items-center justify-center rounded-[9px]"
        style={
          current
            ? { background: "#202020", boxShadow: DARK_FACE_SHADOW }
            : { background: "#ececec", boxShadow: "none" }
        }
      >
        <span
          className={
            current
              ? "block h-2 w-2 rounded-full bg-white/90"
              : "block h-2 w-2 rounded-full bg-[#1c2430]/55"
          }
        />
      </span>
    </motion.span>
  );
}

function PhaseCopy({
  phase,
  titleSize,
}: {
  phase: (typeof PHASES)[number];
  titleSize: "desktop" | "mobile";
}) {
  return (
    <div className="flex flex-col gap-2">
      <p className="m-0 text-[12px] font-medium tracking-[-0.01em] text-[#7a8a9c]">
        <span className="tabular-nums text-[#5a6b7d]">{phase.index}</span>
        <span className="mx-1.5 text-[#b0bcc9]">·</span>
        {phase.when}
      </p>
      <h3
        className={
          titleSize === "desktop"
            ? phase.current
              ? "m-0 text-[22px] font-medium tracking-[-0.03em] text-[#1c2430] sm:text-[24px]"
              : "m-0 text-[22px] font-medium tracking-[-0.03em] text-[#2a3442] sm:text-[24px]"
            : "m-0 text-[20px] font-medium tracking-[-0.03em] text-[#1c2430]"
        }
      >
        {phase.title}
      </h3>
      <p className="m-0 max-w-[24ch] text-[14px] leading-relaxed tracking-[-0.01em] text-[#5a6b7d]">
        {phase.support}
      </p>
    </div>
  );
}

/**
 * Roadmap under impact stats. Mind-map stem/node language + dark-face
 * chrome; quiet sentence-case labels; hierarchy only from the trim ref.
 * Not the orange/dotted content-ref UI.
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
  // Progress fill settles through the current (first) node (~1/8 of rail).
  const stemDraw = useTransform(scrollYProgress, [0.2, 0.75], [0.06, 0.16]);
  const nodeScale = useTransform(scrollYProgress, [0.2, 0.55], [0.82, 1]);

  return (
    <section
      ref={sectionRef}
      id="roadmap"
      aria-label="Roadmap"
      className="relative z-[3] overflow-hidden px-6 py-24 sm:px-10 sm:py-32 lg:px-16 lg:py-36"
    >
      {/* Circles underlay — ~2/5 peek behind timeline; not its own section. */}
      <BottomCirclesWash />
      <motion.div
        className="relative z-[2] mx-auto max-w-[1100px]"
        style={reduceMotion ? undefined : { y, opacity, translateZ: 0 }}
      >
        <p className="m-0 mb-14 text-[13px] font-medium tracking-[-0.01em] text-[#7a8a9c] sm:mb-16">
          Roadmap
        </p>

        {/* Desktop: chrome rail + drop stems + phase nodes */}
        <div className="relative hidden md:block">
          {/* Horizontal stem rail — chrome bar through node centres. */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-[22px] right-[22px] top-[18px] z-0 h-[6px] overflow-hidden rounded-full bg-gradient-to-b from-[#eef3f9] to-[#d7e0ec]"
            style={{ boxShadow: STEM_RAIL_SHADOW }}
          >
            <motion.div
              className="h-full origin-left rounded-full bg-[#202020]"
              style={
                reduceMotion
                  ? { scaleX: 0.16, boxShadow: DARK_FACE_SHADOW }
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
              <li key={phase.index} className="flex flex-col items-start">
                <TimelineNode
                  current={phase.current}
                  scale={reduceMotion ? undefined : nodeScale}
                />
                {/* Vertical drop stem — same chrome language as the rail. */}
                <span
                  aria-hidden="true"
                  className="ml-[17px] mt-0 block h-10 w-[5px] shrink-0 rounded-full bg-gradient-to-b from-[#e8eef5] to-[#d5deea]"
                  style={{ boxShadow: CHROME_SHADOW }}
                >
                  {phase.current ? (
                    <span
                      className="block h-full w-full rounded-full bg-[#202020]"
                      style={{ boxShadow: DARK_FACE_SHADOW }}
                    />
                  ) : null}
                </span>
                <div className="pt-1">
                  <PhaseCopy phase={phase} titleSize="desktop" />
                </div>
              </li>
            ))}
          </ol>
        </div>

        {/* Mobile: vertical stem */}
        <ol className="m-0 flex list-none flex-col p-0 md:hidden">
          {PHASES.map((phase, i) => (
            <li
              key={phase.index}
              className="relative flex gap-5 pb-12 last:pb-0"
            >
              <div className="relative flex w-11 shrink-0 flex-col items-center self-stretch">
                <TimelineNode current={phase.current} />
                {i < PHASES.length - 1 ? (
                  <span
                    aria-hidden="true"
                    className="mt-0 w-[5px] flex-1 overflow-hidden rounded-full bg-gradient-to-b from-[#e8eef5] to-[#d5deea]"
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
              <div className="flex flex-col gap-2 pb-1 pt-2">
                <PhaseCopy phase={phase} titleSize="mobile" />
              </div>
            </li>
          ))}
        </ol>
      </motion.div>
    </section>
  );
}
