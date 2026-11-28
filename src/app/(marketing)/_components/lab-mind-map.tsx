"use client";

import {
  motion,
  useReducedMotion,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import type { CSSProperties, ReactNode } from "react";

import {
  HUB_DOWN_PX,
  HUB_VIEWPORT_FRAC,
  useInnermostRingLift,
} from "@/components/concentric-circles-background";

import { UNSTICK_START, useLabScroll } from "./lab-scroll";

/** Shared vertical trunk hub → T-junction (stretches to ceiling on unstick). */
const STEM_HUB_Y = 402;
const STEM_T_Y = 215.5;
/** Stretch past map top toward viewport ceiling (overflow visible). */
const STEM_CEILING_Y = -420;
const STEM_D = `M645 ${STEM_HUB_Y}V${STEM_T_Y}`;

/**
 * Base SVG keeps only the black hub. Cards, side pills, hub pill, junction
 * nodes, and connector strokes animate here (Framer Motion).
 */
const VB = { w: 1290, h: 490 };
/** Black hub center in the exact SVG — pinned to DISC_CY via HUB_VIEWPORT_FRAC. */
const HUB_Y = 416;

/** Exact card rects from lab-mind-map-exact.svg */
const CARD = {
  tl: { x: 10.5, y: 5.5, w: 298, h: 146 },
  tr: { x: 981, y: 1, w: 299, h: 168 },
  bl: { x: 10, y: 175, w: 299, h: 189 },
  br: { x: 981.5, y: 193.5, w: 298, h: 195 },
} as const;

const PILL = {
  hub: { x: 570, y: 356, w: 149, h: 30 },
  runs: { x: 342, y: 67, w: 101, h: 30 },
  purpose: { x: 342, y: 275, w: 101, h: 30 },
  explore: { x: 835, y: 67, w: 101, h: 30 },
  guards: { x: 835, y: 275, w: 101, h: 30 },
} as const;

/** Junction node boxes from exact SVG (chevron circles). */
const JUNCTION = {
  down: { x: 634, y: 283, w: 22, h: 22 },
  right: { x: 697, y: 175, w: 22, h: 22 },
  left: { x: 563, y: 175, w: 22, h: 22 },
} as const;

/**
 * Fixed trunk (stem + T-bar). Arms are separate static paths — never morph.
 * Draw reverse via pathOffset so stroke continues from the arm tip toward hub.
 */
const TRUNK = {
  left: "M645 402V215.5C645 198.931 631.569 185.5 615 185.5H532",
  right: "M645 402V215.5C645 198.931 658.431 185.5 675 185.5H758",
} as const;

/** Arm only: T-end → card. Lives inside the per-branch shared transform group. */
const ARM: readonly [string, string, string, string] = [
  // 0 BL — Purpose
  "M532 185.5C515.431 185.5 502 198.931 502 215.5V260C502 276.569 488.569 290 472 290H310",
  // 1 TL — Runs
  "M532.002 185.5C515.433 185.5 502.002 172.069 502.002 155.5V110.5C502.002 93.9315 488.57 80.5 472.002 80.5H308.5",
  // 2 BR — Guards
  "M758 185.5C774.569 185.5 788 198.931 788 215.5V260C788 276.569 801.431 290 818 290H979",
  // 3 TR — Explore
  "M757.001 185.5C773.57 185.5 787.001 172.069 787.001 155.5V112C787.001 95.4314 800.433 82 817.001 82H980.5",
];

/**
 * Per-branch pack: connector arm + side pill + card share one transform.
 * cardKey indexes CARD / cardKeys; pill indexes SIDE_PILLS by key.
 */
const BRANCHES = [
  { arm: 0 as const, card: 2, pill: "purpose" as const, trunk: "left" as const },
  { arm: 1 as const, card: 0, pill: "runs" as const, trunk: "left" as const },
  { arm: 2 as const, card: 3, pill: "guards" as const, trunk: "right" as const },
  { arm: 3 as const, card: 1, pill: "explore" as const, trunk: "right" as const },
] as const;

const CHEVRONS = [
  { d: "M649 293L645.781 297.024C645.381 297.524 644.619 297.524 644.219 297.024L641 293", revealAt: 0.72 },
  { d: "M710 190L705.976 186.781C705.476 186.381 705.476 185.619 705.976 185.219L710 182", revealAt: 0.48 },
  { d: "M572 182L576.024 185.219C576.524 185.619 576.524 186.381 576.024 186.781L572 190", revealAt: 0.48 },
] as const;

const LINE_STROKE = "#8B95A3";
const CHEVRON_STROKE = "#7A8494";

/**
 * Overlapping staggered windows — lines draw to hub at slightly different speeds.
 * Absolute pace tracks LAB_SCROLL_VH (900): same fractions ⇒ ~half again vs 600.
 * Max end must stay in sync with LINES_COMPLETE_AT in lab-scroll.tsx.
 */
const LINE_SCROLL = [
  { start: 0.02, end: 0.72 },
  { start: 0.05, end: 0.78 },
  { start: 0.04, end: 0.74 },
  { start: 0.07, end: 0.82 },
] as const;

/**
 * Arm finishes (reaches T) at this fraction of line progress; trunk then
 * draws T → hub on the remainder so reverse stroke still reads card → hub.
 */
const ARM_DRAW_UNTIL = 0.55;

/** Side tags near card end of reverse-drawn stroke. */
const PILL_REVEAL_AT = 0.12;
/** Lab core pill sits just above the hub — late on reverse draw. */
const HUB_PILL_REVEAL_AT = 0.86;
/** T-junction nodes (left/right) — as arms arrive at the T. */
const T_NODE_REVEAL_AT = 0.52;
/** Stem node above Lab core. */
const STEM_NODE_REVEAL_AT = 0.72;

const CARD_ENTRANCE_NO_Y = {
  hidden: { opacity: 0, scale: 0.96 },
  show: (i: number) => ({
    opacity: 1,
    scale: 1,
    transition: {
      delay: 0.1 + i * 0.06,
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  }),
};

const SIDE_PILL_META: Record<
  (typeof BRANCHES)[number]["pill"],
  { icon: string; label: string }
> = {
  purpose: { icon: "orbit", label: "Purpose" },
  runs: { icon: "layers", label: "Runs" },
  guards: { icon: "shield", label: "Guards" },
  explore: { icon: "spark", label: "Explore" },
};

function Slot({
  x,
  y,
  w,
  h,
  z = 1,
  className,
  style,
  children,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  z?: number;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return (
    <div
      className={`absolute ${className ?? ""}`}
      style={{
        left: `${(x / VB.w) * 100}%`,
        top: `${(y / VB.h) * 100}%`,
        width: `${(w / VB.w) * 100}%`,
        height: `${(h / VB.h) * 100}%`,
        zIndex: z,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function PillLabel({
  icon,
  label,
}: {
  icon: ReactNode;
  label: string;
}) {
  return (
    <div className="pointer-events-auto flex h-full w-full items-center justify-center gap-1.5 rounded-[10px] border border-white/95 bg-gradient-to-b from-white to-[#f5f8fc] text-[11px] font-medium tracking-[-0.01em] text-[#2a3442] shadow-[0_1px_0_rgba(255,255,255,0.9)_inset,0_6px_16px_rgba(70,100,140,0.08),0_1px_2px_rgba(40,60,90,0.04)]">
      <span className="lab-pill-icon" aria-hidden="true">
        {icon}
      </span>
      <span>{label}</span>
    </div>
  );
}

function JunctionNode() {
  return (
    <div
      className="h-full w-full rounded-[10px] border border-white/95 bg-[#FDFDFD] shadow-[0_1px_0_rgba(255,255,255,0.9)_inset,0_4px_10px_rgba(70,100,140,0.08)]"
      aria-hidden="true"
    />
  );
}

function HubMark() {
  return (
    <div className="flex flex-col items-center gap-2">
      <div className="lab-pill">Lab core</div>
      <div className="lab-hub-mark" aria-hidden="true">
        <span className="lab-hub-ring lab-hub-ring--outer" />
        <span className="lab-hub-ring lab-hub-ring--mid" />
        <span className="lab-hub-dot" />
      </div>
    </div>
  );
}

function IconOrbit() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <circle cx="7" cy="7" r="5.25" stroke="currentColor" strokeWidth="1.2" />
      <circle cx="7" cy="7" r="1.6" fill="currentColor" />
      <circle cx="11.2" cy="4.2" r="1.1" fill="currentColor" opacity="0.55" />
    </svg>
  );
}

function IconLayers() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path
        d="M7 2.2 L12 5 L7 7.8 L2 5 Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M2 7.2 L7 10 L12 7.2"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2 9.2 L7 12 L12 9.2"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.55"
      />
    </svg>
  );
}

function IconSpark() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path
        d="M7 1.5 V4.2 M7 9.8 V12.5 M1.5 7 H4.2 M9.8 7 H12.5"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinecap="round"
      />
      <circle cx="7" cy="7" r="2.1" stroke="currentColor" strokeWidth="1.2" />
    </svg>
  );
}

function IconShield() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path
        d="M7 1.8 L11.5 3.4 V7.1 C11.5 9.8 9.5 11.7 7 12.4 C4.5 11.7 2.5 9.8 2.5 7.1 V3.4 Z"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function pillIcon(kind: string) {
  if (kind === "orbit") return <IconOrbit />;
  if (kind === "layers") return <IconLayers />;
  if (kind === "spark") return <IconSpark />;
  return <IconShield />;
}

function useStaggeredLineProgress(scrollYProgress: MotionValue<number>) {
  const p0 = useTransform(
    scrollYProgress,
    [LINE_SCROLL[0].start, LINE_SCROLL[0].end],
    [0, 1],
    { clamp: true }
  );
  const p1 = useTransform(
    scrollYProgress,
    [LINE_SCROLL[1].start, LINE_SCROLL[1].end],
    [0, 1],
    { clamp: true }
  );
  const p2 = useTransform(
    scrollYProgress,
    [LINE_SCROLL[2].start, LINE_SCROLL[2].end],
    [0, 1],
    { clamp: true }
  );
  const p3 = useTransform(
    scrollYProgress,
    [LINE_SCROLL[3].start, LINE_SCROLL[3].end],
    [0, 1],
    { clamp: true }
  );
  return [p0, p1, p2, p3] as const;
}

/** Shared stem progress — max of the four lines (nodes sit on shared trunk). */
function useStemProgress(lines: readonly MotionValue<number>[]) {
  return useTransform(() => Math.max(...lines.map((p) => p.get())));
}

/**
 * Per-branch lift as % of map height. Applied once on the shared branch
 * group (arm SVG + side pill + card) — no path morphing.
 */
function useBranchLift(
  scrollYProgress: MotionValue<number>,
  index: number,
  reduceMotion: boolean | null
) {
  // Soft, slow, heavily overlapping with sibling branches.
  const start = 0.02 + index * 0.03;
  const mid = start + 0.4;
  const end = mid + 0.34;
  const lift = reduceMotion ? 0 : -22;
  const raw = useTransform(
    scrollYProgress,
    [start, mid, end],
    lift === 0 ? [0, 0, 0] : [0, lift * 1.1, lift],
    { clamp: true }
  );
  const sprung = useSpring(raw, { stiffness: 40, damping: 22, mass: 1.1 });
  // Quantize — cuts subpixel compositor flicker on scroll.
  const svgY = useTransform(sprung, (v) => Math.round(v * 2) / 2);
  return useTransform(svgY, (v) => `${(v / VB.h) * 100}%`);
}

/** Static arm stroke; draws card → T on the first ARM_DRAW_UNTIL of progress. */
function ArmStroke({
  d,
  progress,
  reduced,
}: {
  d: string;
  progress: MotionValue<number>;
  reduced: boolean;
}) {
  const pathLength = useTransform(
    progress,
    [0, ARM_DRAW_UNTIL],
    [0, 1],
    { clamp: true }
  );
  const pathOffset = useTransform(
    progress,
    [0, ARM_DRAW_UNTIL],
    [1, 0],
    { clamp: true }
  );

  if (reduced) {
    return (
      <path
        d={d}
        fill="none"
        stroke={LINE_STROKE}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    );
  }

  return (
    <motion.path
      d={d}
      fill="none"
      stroke={LINE_STROKE}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ pathLength, pathOffset }}
    />
  );
}

/** Fixed trunk stroke; draws T → hub after arms arrive. */
function TrunkStroke({
  d,
  progress,
  reduced,
}: {
  d: string;
  progress: MotionValue<number>;
  reduced: boolean;
}) {
  const pathLength = useTransform(
    progress,
    [ARM_DRAW_UNTIL, 1],
    [0, 1],
    { clamp: true }
  );
  const pathOffset = useTransform(
    progress,
    [ARM_DRAW_UNTIL, 1],
    [1, 0],
    { clamp: true }
  );

  if (reduced) {
    return (
      <path
        d={d}
        fill="none"
        stroke={LINE_STROKE}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    );
  }

  return (
    <motion.path
      d={d}
      fill="none"
      stroke={LINE_STROKE}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ pathLength, pathOffset }}
    />
  );
}

function FadeIn({
  progress,
  revealAt,
  reduced,
  className,
  children,
}: {
  progress: MotionValue<number>;
  revealAt: number;
  reduced: boolean;
  className?: string;
  children: ReactNode;
}) {
  const opacity = useTransform(
    progress,
    [revealAt, revealAt + 0.08],
    [0, 1],
    { clamp: true }
  );

  if (reduced) {
    return <div className={className ?? "h-full w-full"}>{children}</div>;
  }

  // translateZ keeps a stable compositor layer while opacity eases — no will-change toggle.
  return (
    <motion.div
      className={`lab-gpu-layer ${className ?? "h-full w-full"}`}
      style={{ opacity, translateZ: 0 }}
    >
      {children}
    </motion.div>
  );
}

function DesktopMap({
  unstickY,
}: {
  unstickY: MotionValue<string>;
}) {
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useLabScroll();
  const lineProgress = useStaggeredLineProgress(scrollYProgress);
  const stemProgress = useStemProgress(lineProgress);

  // Same innermost ring lift so black hub stays locked on DISC_CY.
  const hubLockY = useInnermostRingLift(scrollYProgress, reduceMotion);

  // One lift MotionValue per card index — branch group applies it once.
  const lift0 = useBranchLift(scrollYProgress, 0, reduceMotion);
  const lift1 = useBranchLift(scrollYProgress, 1, reduceMotion);
  const lift2 = useBranchLift(scrollYProgress, 2, reduceMotion);
  const lift3 = useBranchLift(scrollYProgress, 3, reduceMotion);
  const branchLifts = [lift0, lift1, lift2, lift3];

  const chevronOp0 = useTransform(
    stemProgress,
    [CHEVRONS[0].revealAt, CHEVRONS[0].revealAt + 0.08],
    [0, 1],
    { clamp: true }
  );
  const chevronOp1 = useTransform(
    stemProgress,
    [CHEVRONS[1].revealAt, CHEVRONS[1].revealAt + 0.08],
    [0, 1],
    { clamp: true }
  );
  const chevronOp2 = useTransform(
    stemProgress,
    [CHEVRONS[2].revealAt, CHEVRONS[2].revealAt + 0.08],
    [0, 1],
    { clamp: true }
  );
  const chevronOpacities = [chevronOp0, chevronOp1, chevronOp2];

  const stemChevron = CHEVRONS[0]!;
  const sideChevrons = CHEVRONS.slice(1);
  const stickyStemOpacity = useTransform(
    stemProgress,
    [0.92, 1],
    [0, 1],
    { clamp: true }
  );

  // Vertical stem stretches to the ceiling as cards/arms exit.
  const stemD = useTransform(scrollYProgress, (p) => {
    if (reduceMotion || p <= UNSTICK_START) return STEM_D;
    const t = Math.min(1, (p - UNSTICK_START) / (1 - UNSTICK_START));
    const soft = t * t;
    const top = STEM_T_Y + (STEM_CEILING_Y - STEM_T_Y) * soft;
    return `M645 ${STEM_HUB_Y}V${top}`;
  });

  const hubFrac = HUB_Y / VB.h;
  const MAP_SCALE = 1.18;
  const mapH = `min(${48 * MAP_SCALE}dvh, calc((100vw - 32px) * ${VB.h} / ${VB.w} * ${MAP_SCALE}), ${430 * MAP_SCALE}px)`;
  const mapFrameStyle = {
    height: mapH,
    width: `calc(${mapH} * ${VB.w} / ${VB.h})`,
    top: `calc(${HUB_VIEWPORT_FRAC * 100}dvh + ${HUB_DOWN_PX}px - ${hubFrac} * ${mapH})`,
  } as CSSProperties;

  const cardKeys = ["tl", "tr", "bl", "br"] as const;

  return (
    <div className="absolute inset-0 hidden md:block">
      {/* Branches + trunks + junctions — ease out of sticky after hub buffer. */}
      <motion.div
        className="absolute inset-0 lab-gpu-layer"
        style={reduceMotion ? undefined : { y: unstickY }}
      >
        <motion.div
          className="absolute inset-0 lab-gpu-layer"
          style={reduceMotion ? undefined : { y: hubLockY }}
        >
          <div
            className="absolute left-1/2 -translate-x-1/2 lab-gpu-layer"
            style={mapFrameStyle}
          >
            {/* Fixed trunk (stem+T) — no per-branch lift, no morph. */}
            <svg
              className="pointer-events-none absolute inset-0 h-full w-full lab-gpu-layer"
              viewBox={`0 0 ${VB.w} ${VB.h}`}
              fill="none"
              aria-hidden="true"
            >
              <TrunkStroke
                d={TRUNK.left}
                progress={stemProgress}
                reduced={!!reduceMotion}
              />
              <TrunkStroke
                d={TRUNK.right}
                progress={stemProgress}
                reduced={!!reduceMotion}
              />
              {sideChevrons.map((c, i) =>
                reduceMotion ? (
                  <path
                    key={`c-${i + 1}`}
                    d={c.d}
                    fill="none"
                    stroke={CHEVRON_STROKE}
                    strokeWidth={2}
                    strokeLinecap="round"
                  />
                ) : (
                  <motion.path
                    key={`c-${i + 1}`}
                    d={c.d}
                    fill="none"
                    stroke={CHEVRON_STROKE}
                    strokeWidth={2}
                    strokeLinecap="round"
                    style={{ opacity: chevronOpacities[i + 1] }}
                  />
                )
              )}
            </svg>

            <Slot {...JUNCTION.left} z={1}>
              <FadeIn
                progress={stemProgress}
                revealAt={T_NODE_REVEAL_AT}
                reduced={!!reduceMotion}
              >
                <JunctionNode />
              </FadeIn>
            </Slot>
            <Slot {...JUNCTION.right} z={1}>
              <FadeIn
                progress={stemProgress}
                revealAt={T_NODE_REVEAL_AT}
                reduced={!!reduceMotion}
              >
                <JunctionNode />
              </FadeIn>
            </Slot>

            <Slot {...PILL.hub} z={1}>
              <FadeIn
                progress={stemProgress}
                revealAt={HUB_PILL_REVEAL_AT}
                reduced={!!reduceMotion}
              >
                <div className="pointer-events-auto flex h-full w-full items-center justify-center rounded-[10px] border border-white/95 bg-gradient-to-b from-white to-[#f5f8fc] text-[11px] font-medium tracking-[-0.015em] text-[#2a3442] shadow-[0_1px_0_rgba(255,255,255,0.9)_inset,0_6px_16px_rgba(70,100,140,0.08)]">
                  Lab core
                </div>
              </FadeIn>
            </Slot>

            {/*
              One shared transform per branch: arm + side tag + card.
              Static path geometry — never morph.
            */}
            {BRANCHES.map((branch) => {
              const cardKey = cardKeys[branch.card]!;
              const card = CARD[cardKey];
              const pill = PILL[branch.pill];
              const meta = SIDE_PILL_META[branch.pill];
              return (
                <motion.div
                  key={branch.pill}
                  className="absolute inset-0 lab-gpu-layer"
                  style={{
                    y: reduceMotion ? "0%" : branchLifts[branch.card],
                    translateZ: 0,
                  }}
                >
                  <svg
                    className="pointer-events-none absolute inset-0 h-full w-full"
                    viewBox={`0 0 ${VB.w} ${VB.h}`}
                    fill="none"
                    aria-hidden="true"
                  >
                    <ArmStroke
                      d={ARM[branch.arm]}
                      progress={lineProgress[branch.arm]!}
                      reduced={!!reduceMotion}
                    />
                  </svg>

                  <div
                    className="absolute"
                    style={{
                      left: `${(pill.x / VB.w) * 100}%`,
                      top: `${(pill.y / VB.h) * 100}%`,
                      width: `${(pill.w / VB.w) * 100}%`,
                      height: `${(pill.h / VB.h) * 100}%`,
                      zIndex: 1,
                    }}
                  >
                    <FadeIn
                      progress={lineProgress[branch.arm]!}
                      revealAt={PILL_REVEAL_AT}
                      reduced={!!reduceMotion}
                    >
                      <PillLabel
                        icon={pillIcon(meta.icon)}
                        label={meta.label}
                      />
                    </FadeIn>
                  </div>

                  <div
                    className="absolute"
                    style={{
                      left: `${(card.x / VB.w) * 100}%`,
                      top: `${(card.y / VB.h) * 100}%`,
                      width: `${(card.w / VB.w) * 100}%`,
                      height: `${(card.h / VB.h) * 100}%`,
                      zIndex: 2,
                    }}
                  >
                    <motion.div
                      className="lab-map-card h-full w-full"
                      custom={branch.card}
                      variants={CARD_ENTRANCE_NO_Y}
                      initial={reduceMotion ? false : "hidden"}
                      animate="show"
                    />
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      </motion.div>

      {/* Sticky: black hub + stretching stem + stem node. */}
      <motion.div
        className="pointer-events-none absolute inset-0 lab-gpu-layer"
        style={reduceMotion ? undefined : { y: hubLockY }}
      >
        <div
          className="absolute left-1/2 -translate-x-1/2 lab-gpu-layer"
          style={mapFrameStyle}
        >
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
            viewBox={`0 0 ${VB.w} ${VB.h}`}
            fill="none"
            aria-hidden="true"
            style={{ overflow: "visible" }}
          >
            {reduceMotion ? (
              <path
                d={STEM_D}
                fill="none"
                stroke={LINE_STROKE}
                strokeWidth={2}
                strokeLinecap="round"
              />
            ) : (
              <motion.path
                d={stemD}
                fill="none"
                stroke={LINE_STROKE}
                strokeWidth={2}
                strokeLinecap="round"
                style={{ opacity: stickyStemOpacity }}
              />
            )}
            {reduceMotion ? (
              <path
                d={stemChevron.d}
                fill="none"
                stroke={CHEVRON_STROKE}
                strokeWidth={2}
                strokeLinecap="round"
              />
            ) : (
              <motion.path
                d={stemChevron.d}
                fill="none"
                stroke={CHEVRON_STROKE}
                strokeWidth={2}
                strokeLinecap="round"
                style={{ opacity: chevronOpacities[0] }}
              />
            )}
          </svg>

          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/lab-mind-map-base.svg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full select-none"
            draggable={false}
          />

          <Slot {...JUNCTION.down} z={1}>
            <FadeIn
              progress={stemProgress}
              revealAt={STEM_NODE_REVEAL_AT}
              reduced={!!reduceMotion}
            >
              <JunctionNode />
            </FadeIn>
          </Slot>
        </div>
      </motion.div>
    </div>
  );
}

function MobileStack() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="mx-auto flex w-full max-w-[320px] flex-col items-center gap-4 md:hidden">
      <HubMark />
      <div className="lab-mobile-stem" aria-hidden="true" />
      {(
        [
          { icon: <IconLayers />, label: "Runs" },
          { icon: <IconOrbit />, label: "Purpose" },
          { icon: <IconSpark />, label: "Explore" },
          { icon: <IconShield />, label: "Guards" },
        ] as const
      ).map((pill, i) => (
        <div key={pill.label} className="flex w-full flex-col items-center gap-4">
          <div className="w-[100px]">
            <div className="lab-pill inline-flex w-full items-center justify-center gap-1.5">
              <span className="lab-pill-icon" aria-hidden="true">
                {pill.icon}
              </span>
              <span>{pill.label}</span>
            </div>
          </div>
          <motion.div
            className="lab-map-card h-[140px] w-full"
            custom={i}
            variants={CARD_ENTRANCE_NO_Y}
            initial={reduceMotion ? false : "hidden"}
            animate="show"
          />
        </div>
      ))}
    </div>
  );
}

export function LabMindMap({
  unstickY,
}: {
  unstickY: MotionValue<string>;
}) {
  return (
    <section
      id="lab-map"
      aria-label="Lab themes"
      className="absolute inset-0 z-[2]"
    >
      <DesktopMap unstickY={unstickY} />
      <div className="absolute inset-x-0 top-[120px] bottom-4 overflow-y-auto md:hidden">
        <MobileStack />
      </div>
    </section>
  );
}
