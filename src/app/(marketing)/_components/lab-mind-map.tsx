"use client";

import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";

import { useInnermostRingLift } from "@/components/concentric-circles-background";

import { HubExpandCard, useHubCircleOpacity } from "./hub-expand-card";
import { PreExpandStemCopy } from "./pre-expand-stem-copy";
import { useLabScroll } from "./lab-scroll";
import {
  hubExpandStemOpacityAt,
  LINE_SCROLL,
  SETTLE_HUB_FRAC,
  stemStretchAt,
  stemUnstickSvg,
  stemUnstickSvgFromMapPx,
  TITLE_CARDS_EXTRA_UP_PX,
} from "./lab-timing";

/**
 * Vertical stem: ONE continuous path on the forks' chrome layer (unstickY).
 * Split stub+lower on two GPU layers left visible seams at the crotch and
 * through the chevron even with long SVG overlap. Single path shares the
 * forks' transform — no compositor misalignment. Top is exactly the V
 * merge Y — never a leftover vertical above the crotch (EW-83/EW-85).
 * Lab core + chevron sit opaque on top. Stretch extends the BOTTOM by
 * chrome↔centre relative travel so the tip tracks the hub 1:1. Fork
 * curves never morph.
 */
const STEM_HUB_Y = 402; // HUB_Y (416) − hub radius (14)
/** V crotch — stem must start here, not above (exact SVG uses V215.5). */
const STEM_MERGE_Y = 215.5;
const STEM_TOP_Y = STEM_MERGE_Y;
const MAP_SCALE = 1.18;
/**
 * Fallback map height (dvh) before ResizeObserver measures the real frame.
 * Real stretch uses stemUnstickSvgFromMapPx — px-cap makes a fixed dvh short.
 */
const MAP_H_DVH = 48 * MAP_SCALE;
const STEM_UNSTICK_SVG_FALLBACK = stemUnstickSvg(MAP_H_DVH, 490);
/**
 * Chrome lift in SVG units at the capped map height (430×MAP_SCALE). Matches
 * TITLE_CARDS_EXTRA_UP so the tip lands on the hub rim — not the old /280
 * overshoot that drew past the disc.
 */
const STEM_LIFT_SVG = Math.round(
  (TITLE_CARDS_EXTRA_UP_PX * 490) / (430 * MAP_SCALE)
);

/**
 * Base SVG keeps only the black hub. Cards, side pills, hub pill, junction
 * nodes, and connector strokes animate here (Framer Motion).
 */
const VB = { w: 1290, h: 490 };
/** Black hub center in the exact SVG — pinned to DISC_CY at sticky-hold Y. */
const HUB_Y = 416;

/**
 * Live HTML/CSS chrome (card-chrome-html.svg): outer 159² × 1.2, then +15%
 * for real cards. Dummies stay at the pre-bump size so reals read ~15% larger.
 * Shared TOP/BOT mids + symmetric hub edges → equal L/R gaps.
 */
const CARD_BASE = Math.round(159 * 1.2); // 191
const CARD_OUTER = Math.round(CARD_BASE * 1.15); // 220
const CARD_DUMMY = CARD_BASE; // 191
const CARD_GAP = 16; // uniform gutter between columns / dummy rows
const CARD_PAIR_GAP = 14; // vertical gap between top/bottom reals
const CARD_HUB_L = 309; // left cards' right edge
const CARD_HUB_R = 981; // right cards' left edge (= 645 + (645 - 309))
/** Keep the real-pair centre where the prior 191² stack sat. */
const CARD_PAIR_CENTER = (79.5 + 282.25) / 2; // 180.875
const CARD_TOP_MID = CARD_PAIR_CENTER - (CARD_OUTER + CARD_PAIR_GAP) / 2;
const CARD_BOT_MID = CARD_PAIR_CENTER + (CARD_OUTER + CARD_PAIR_GAP) / 2;
const CARD = {
  tl: {
    x: CARD_HUB_L - CARD_OUTER,
    y: CARD_TOP_MID - CARD_OUTER / 2,
    w: CARD_OUTER,
    h: CARD_OUTER,
  },
  tr: {
    x: CARD_HUB_R,
    y: CARD_TOP_MID - CARD_OUTER / 2,
    w: CARD_OUTER,
    h: CARD_OUTER,
  },
  bl: {
    x: CARD_HUB_L - CARD_OUTER,
    y: CARD_BOT_MID - CARD_OUTER / 2,
    w: CARD_OUTER,
    h: CARD_OUTER,
  },
  br: {
    x: CARD_HUB_R,
    y: CARD_BOT_MID - CARD_OUTER / 2,
    w: CARD_OUTER,
    h: CARD_OUTER,
  },
} as const;

/**
 * Synthetic blank cards — left column of 3, right mirrored.
 * Vertical pitch = dummy + gap; column skewed by half a real step so
 * dummy/real rows never share a top or bottom edge.
 * Fade is CSS mask only (never element opacity) so chrome/face shadows
 * wash out with the plate instead of flattening.
 */
const SYNTH_PITCH = CARD_DUMMY + CARD_GAP;
const SYNTH_SKEW = (CARD_OUTER + CARD_PAIR_GAP) / 2;
const SYNTH_LEFT_X = CARD.tl.x - CARD_GAP - CARD_DUMMY;
const SYNTH_RIGHT_X = CARD.tr.x + CARD_OUTER + CARD_GAP;
const SYNTH_MIDS = [
  CARD_TOP_MID - SYNTH_SKEW,
  CARD_TOP_MID - SYNTH_SKEW + SYNTH_PITCH,
  CARD_TOP_MID - SYNTH_SKEW + SYNTH_PITCH * 2,
] as const;
/** Extra box around each dummy so the mask covers chrome/face shadow bleed. */
const SYNTH_SHADOW_PAD_PX = 40;

/**
 * Centre-distance edge mask — outer rim → transparent, inner rim → peak.
 * Peak falls with |dx|/|dy| so mid plates read stronger than top/bot.
 * Face tones stay full #fff / #ECECEC / #202020; no opacity / no tint fade.
 */
function synthEdgeMask(
  cx: number,
  cy: number,
  side: "left" | "right",
): string {
  const dx = (cx - VB.w / 2) / (VB.w * 0.52);
  const dy = (cy - CARD_PAIR_CENTER) / (VB.h * 0.65);
  const ax = Math.abs(dx);
  const ay = Math.abs(dy);
  const peak = Math.max(0.3, Math.min(0.92, 1.5 - ax * 0.5 - ay * 0.5));
  const soft = (peak * 0.1).toFixed(3);
  const hard = peak.toFixed(3);
  // Strong wash across most of the padded box; only the centre-facing
  // third keeps near-peak alpha (shadows included via wrapper pad).
  if (side === "left") {
    return `linear-gradient(90deg, transparent 0%, rgba(0,0,0,${soft}) 32%, rgba(0,0,0,${hard}) 100%)`;
  }
  return `linear-gradient(270deg, transparent 0%, rgba(0,0,0,${soft}) 32%, rgba(0,0,0,${hard}) 100%)`;
}

/** Blank face tones — same chrome stack as real cards; mix white/grey/black. */
type SynthTone = "white" | "light" | "dark";
/** Left top→bot, right top→bot — varied so each side shows the mix. */
const SYNTH_TONES = [
  "white",
  "dark",
  "light",
  "light",
  "white",
  "dark",
] as const satisfies readonly SynthTone[];

const SYNTH_CARDS = [
  ...SYNTH_MIDS.map((mid, i) => {
    const x = SYNTH_LEFT_X;
    const y = mid - CARD_DUMMY / 2;
    return {
      id: `synth-l${i}`,
      x,
      y,
      w: CARD_DUMMY,
      h: CARD_DUMMY,
      side: "left" as const,
      mask: synthEdgeMask(x + CARD_DUMMY / 2, mid, "left"),
      tone: SYNTH_TONES[i],
    };
  }),
  ...SYNTH_MIDS.map((mid, i) => {
    const x = SYNTH_RIGHT_X;
    const y = mid - CARD_DUMMY / 2;
    return {
      id: `synth-r${i}`,
      x,
      y,
      w: CARD_DUMMY,
      h: CARD_DUMMY,
      side: "right" as const,
      mask: synthEdgeMask(x + CARD_DUMMY / 2, mid, "right"),
      tone: SYNTH_TONES[3 + i],
    };
  }),
] as const;

/** Side tags match card categories (not the old Runs/Purpose/Explore/Guards). */
const PILL = {
  hub: { x: 570, y: 356, w: 149, h: 30 },
  privacy: { x: 318, y: CARD_TOP_MID - 15, w: 128, h: 30 },
  operators: { x: 292, y: CARD_BOT_MID - 15, w: 188, h: 30 },
  warning: { x: 778, y: CARD_TOP_MID - 15, w: 168, h: 30 },
  calibration: { x: 828, y: CARD_BOT_MID - 15, w: 118, h: 30 },
} as const;

/** Junction node boxes from exact SVG (chevron circles). */
const JUNCTION = {
  down: { x: 634, y: 283, w: 22, h: 22 },
  right: { x: 697, y: 175, w: 22, h: 22 },
  left: { x: 563, y: 175, w: 22, h: 22 },
} as const;

/**
 * Fork only (T-curves from merge outward). Vertical stem is separate — never
 * scale/morph these paths. Draw reverse via pathOffset (arm tip → merge).
 */
const FORK = {
  left: "M645 215.5C645 198.931 631.569 185.5 615 185.5H532",
  right: "M645 215.5C645 198.931 658.431 185.5 675 185.5H758",
} as const;

/** Arm only: T-end → card. Lives inside the per-branch shared transform group. */
const ARM: readonly [string, string, string, string] = [
  // 0 BL — Operators stay in control (hub edge CARD_HUB_L, mid Y = CARD_BOT_MID)
  `M532 185.5C515.431 185.5 502 198.931 502 215.5V${CARD_BOT_MID - 30}C502 ${CARD_BOT_MID - 13.431} 488.569 ${CARD_BOT_MID} 472 ${CARD_BOT_MID}H${CARD_HUB_L}`,
  // 1 TL — Data privacy (hub edge CARD_HUB_L, mid Y = CARD_TOP_MID)
  `M532.002 185.5C515.433 185.5 502.002 172.069 502.002 155.5V${CARD_TOP_MID + 24.5}C502.002 ${CARD_TOP_MID + 7.9315} 488.57 ${CARD_TOP_MID} 472.002 ${CARD_TOP_MID}H${CARD_HUB_L}`,
  // 2 BR — Calibration (hub edge CARD_HUB_R, mid Y = CARD_BOT_MID)
  `M758 185.5C774.569 185.5 788 198.931 788 215.5V${CARD_BOT_MID - 30.75}C788 ${CARD_BOT_MID - 14.181} 801.431 ${CARD_BOT_MID} 818 ${CARD_BOT_MID}H${CARD_HUB_R}`,
  // 3 TR — Early warning system (hub edge CARD_HUB_R, mid Y = CARD_TOP_MID)
  `M757.001 185.5C773.57 185.5 787.001 172.069 787.001 155.5V${CARD_TOP_MID + 30}C787.001 ${CARD_TOP_MID + 13.4314} 800.433 ${CARD_TOP_MID} 817.001 ${CARD_TOP_MID}H${CARD_HUB_R}`,
];

/**
 * Per-branch pack: connector arm + side pill + card share one transform.
 * Wipe direction lives on PILL_WIPE[pill].dir (left L→R, right R→L).
 */
const BRANCHES = [
  { arm: 0 as const, card: 2, pill: "operators" as const },
  { arm: 1 as const, card: 0, pill: "privacy" as const },
  { arm: 2 as const, card: 3, pill: "calibration" as const },
  { arm: 3 as const, card: 1, pill: "warning" as const },
] as const;

/**
 * Chevron glyphs in junction-local coords (22×22 viewBox), from exact SVG
 * offsets relative to JUNCTION boxes — drawn INSIDE the white nodes so the
 * boxes can never cover them.
 */
const CHEVRON_LOCAL = {
  down: "M15 10L11.781 14.024C11.381 14.524 10.619 14.524 10.219 14.024L7 10",
  right: "M13 15L8.976 11.781C8.476 11.381 8.476 10.619 8.976 10.219L13 7",
  left: "M9 7L13.024 10.219C13.524 10.619 13.524 11.381 13.024 11.781L9 15",
} as const;

const LINE_STROKE = "#8B95A3";
const CHEVRON_STROKE = "#7A8494";

/**
 * Draw phases of line progress (card → hub):
 *   0 → ARM_DRAW_UNTIL     arm (card → T-end)
 *   ARM → FORK_DRAW_UNTIL  fork (T-end → merge)
 *   FORK → 1               centre stem (merge → hub) — only AFTER sidelines meet
 */
const ARM_DRAW_UNTIL = 0.55;
const FORK_DRAW_UNTIL = 0.82;
/**
 * Arm tip lag behind side-tag wipe (line progress). Wipe starts at 0 fully
 * collapsed (EW-105); stroke waits so its tip never leads the white shell —
 * including Operators, where the tip begins mid-pill (EW-100).
 */
const ARM_TIP_LAG = 0.06;

/**
 * Per-pill wipe windows (line progress), measured against reverse-drawn arm
 * tip vs pill edges. Wipe `start` stays ≥ 0 so the shell is fully collapsed
 * at rest (EW-105). ARM_TIP_LAG + ease-out wipe keep the stroke tucked under
 * the wipe front (EW-100).
 */
const PILL_WIPE = {
  operators: { start: 0, end: 0.285, dir: "ltr" as const },
  privacy: { start: 0, end: 0.205, dir: "ltr" as const },
  calibration: { start: 0.04, end: 0.25, dir: "rtl" as const },
  warning: { start: 0.04, end: 0.335, dir: "rtl" as const },
} as const;
/** Text/icon fade window after the shell is fully wiped open. */
const PILL_TEXT_FADE = 0.08;
/** Lab core pill — late, once the stem is underway. */
const HUB_PILL_REVEAL_AT = 0.9;
/** T-junction nodes (left/right) — as arms arrive at the T. */
const T_NODE_REVEAL_AT = 0.52;
/** Stem node above Lab core — when the centre stem starts. */
const STEM_NODE_REVEAL_AT = FORK_DRAW_UNTIL;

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

/**
 * HTML/CSS chrome (card-chrome-html.svg) + hi-res icon PNG only.
 * dark: white outer + #202020 face + face shadow
 * light: #FAFAFB outer + #ECECEC face, no face shadow
 */
type CardTone = "dark" | "light" | "white";
type CardIconSpec = { src: string; tone: CardTone };

const LEFT_CARD_ICON = {
  top: { src: "/lab-icon-privacy.png", tone: "dark" },
  bottom: { src: "/lab-icon-operators.png", tone: "light" },
} as const satisfies Record<string, CardIconSpec>;

const RIGHT_CARD_ICON = {
  top: { src: "/lab-icon-warning.png", tone: "light" },
  bottom: { src: "/lab-icon-calibration.png", tone: "dark" },
} as const satisfies Record<string, CardIconSpec>;

const CARD_ARIA = {
  tl: "Data privacy",
  bl: "Operators stay in control",
  tr: "Early warning system",
  br: "Calibration",
} as const;

function CardChrome({ spec }: { spec: CardIconSpec }) {
  return (
    <div
      className={`lab-map-card lab-map-card--chrome lab-map-card--${spec.tone} relative h-full w-full`}
    >
      <div className="lab-map-card-shell" aria-hidden="true" />
      <div className="lab-map-card-face" aria-hidden="true">
        <div className="lab-map-card-face-clip">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={spec.src}
            alt=""
            draggable={false}
            className="lab-map-card-icon"
          />
        </div>
      </div>
    </div>
  );
}

/** Blank peripheral plate — identical chrome/shell/face stack, no icon. */
function SynthCard({ tone }: { tone: SynthTone }) {
  return (
    <div
      className={`lab-map-card lab-map-card--chrome lab-map-card--synth lab-map-card--${tone} relative h-full w-full`}
      aria-hidden="true"
    >
      <div className="lab-map-card-shell" />
      <div className="lab-map-card-face" />
    </div>
  );
}

function LeftCardArt({ panel }: { panel: keyof typeof LEFT_CARD_ICON }) {
  return <CardChrome spec={LEFT_CARD_ICON[panel]} />;
}

function RightCardArt({ panel }: { panel: keyof typeof RIGHT_CARD_ICON }) {
  return <CardChrome spec={RIGHT_CARD_ICON[panel]} />;
}

const SIDE_PILL_META: Record<
  (typeof BRANCHES)[number]["pill"],
  { icon: string; label: string }
> = {
  privacy: { icon: "shield", label: "Data privacy" },
  operators: { icon: "orbit", label: "Operators stay in control" },
  warning: { icon: "spark", label: "Early warning system" },
  calibration: { icon: "layers", label: "Calibration" },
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

const PILL_SHELL_CLASS =
  "pointer-events-auto flex h-full w-full items-center justify-center gap-1.5 rounded-[10px] border border-white/95 bg-gradient-to-b from-white to-[#f5f8fc] text-[11px] font-medium tracking-[-0.01em] text-[#2a3442] shadow-[0_1px_0_rgba(255,255,255,0.9)_inset,0_6px_16px_rgba(70,100,140,0.08),0_1px_2px_rgba(40,60,90,0.04)]";

/**
 * Side tag: wipe the opaque shell with the stroke (L→R / R→L), then fade
 * icon+label only once the pill is fully revealed — never fade the shell
 * while the line draws behind. Window is per-pill so the wipe front stays
 * ahead of (or synced with) the arm tip.
 */
function PillWipeReveal({
  progress,
  pill,
  reduced,
  icon,
  label,
}: {
  progress: MotionValue<number>;
  pill: keyof typeof PILL_WIPE;
  reduced: boolean;
  icon: ReactNode;
  label: string;
}) {
  const { start, end, dir } = PILL_WIPE[pill];
  const clipPath = useTransform(progress, (p) => {
    if (p <= start) {
      return dir === "ltr"
        ? "inset(0 100% 0 0)"
        : "inset(0 0 0 100%)";
    }
    if (p >= end) return "inset(0 0 0 0)";
    const t = (p - start) / (end - start);
    // Ease-out: shell races ahead early so the lagged tip stays covered.
    const eased = 1 - (1 - t) * (1 - t);
    // Quantize to 0.5% so mid-wipe scroll doesn't rewrite clip-path every
    // sub-pixel tick (same visual envelope, fewer style invalidations).
    const hidden = Math.round((1 - eased) * 200) / 2;
    return dir === "ltr"
      ? `inset(0 ${hidden}% 0 0)`
      : `inset(0 0 0 ${hidden}%)`;
  });

  const textOpacity = useTransform(
    progress,
    [end, end + PILL_TEXT_FADE],
    [0, 1],
    { clamp: true }
  );

  if (reduced) {
    return (
      <div className={PILL_SHELL_CLASS}>
        <span className="lab-pill-icon" aria-hidden="true">
          {icon}
        </span>
        <span>{label}</span>
      </div>
    );
  }

  return (
    <motion.div
      className={`lab-gpu-layer ${PILL_SHELL_CLASS}`}
      style={{ clipPath, translateZ: 0 }}
    >
      <motion.span
        className="lab-pill-icon inline-flex"
        aria-hidden="true"
        style={{ opacity: textOpacity }}
      >
        {icon}
      </motion.span>
      <motion.span style={{ opacity: textOpacity }}>{label}</motion.span>
    </motion.div>
  );
}

function JunctionNode({
  chevron,
}: {
  chevron: keyof typeof CHEVRON_LOCAL;
}) {
  return (
    <div
      className="relative flex h-full w-full items-center justify-center rounded-[10px] border border-white/95 bg-[#FDFDFD] shadow-[0_1px_0_rgba(255,255,255,0.9)_inset,0_4px_10px_rgba(70,100,140,0.08)]"
      aria-hidden="true"
    >
      <svg
        className="absolute inset-0 h-full w-full"
        viewBox="0 0 22 22"
        fill="none"
      >
        <path
          d={CHEVRON_LOCAL[chevron]}
          stroke={CHEVRON_STROKE}
          strokeWidth={2}
          strokeLinecap="round"
        />
      </svg>
    </div>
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
 * Hide round-cap stubs until the stroke actually starts drawing.
 * pathLength≈0 still paints a dot with strokeLinecap="round".
 * Optional endAt lets fork finish before the stem starts.
 */
function useStrokeReveal(
  progress: MotionValue<number>,
  startAt: number,
  endAt: number = 1
) {
  const pathLength = useTransform(
    progress,
    [startAt, endAt],
    [0, 1],
    { clamp: true }
  );
  const pathOffset = useTransform(
    progress,
    [startAt, endAt],
    [1, 0],
    { clamp: true }
  );
  // Stay fully hidden until draw begins — kills the round-cap stub dots.
  const opacity = useTransform(
    progress,
    [startAt, startAt + 0.012],
    [0, 1],
    { clamp: true }
  );
  return { pathLength, pathOffset, opacity };
}

/**
 * Static arm stroke; draws card → T on [ARM_TIP_LAG, ARM_DRAW_UNTIL] so the
 * tip trails the side-tag wipe (never sticks out past the white edge).
 */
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
    [ARM_TIP_LAG, ARM_DRAW_UNTIL],
    [0, 1],
    { clamp: true }
  );
  const pathOffset = useTransform(
    progress,
    [ARM_TIP_LAG, ARM_DRAW_UNTIL],
    [1, 0],
    { clamp: true }
  );
  const opacity = useTransform(
    progress,
    [ARM_TIP_LAG, ARM_TIP_LAG + 0.012],
    [0, 1],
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
      style={{ pathLength, pathOffset, opacity }}
    />
  );
}

/** Fork stroke; draws after arms arrive (T-end → merge), finishes before stem. */
function ConnectorStroke({
  d,
  progress,
  reduced,
}: {
  d: string;
  progress: MotionValue<number>;
  reduced: boolean;
}) {
  const { pathLength, pathOffset, opacity } = useStrokeReveal(
    progress,
    ARM_DRAW_UNTIL,
    FORK_DRAW_UNTIL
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
      style={{ pathLength, pathOffset, opacity }}
    />
  );
}

/**
 * Post-merge vertical — single continuous path. Framer `pathLength` desyncs
 * under viewBox scale on pure-vertical strokes; drive dasharray from
 * getTotalLength() in SVG user units. Draw start→end (crotch → hub) so the
 * stem grows down from the fork join with no mid-segment gaps. Clear dashes
 * when fully drawn.
 */
function StemStroke({
  d,
  progress,
}: {
  d: MotionValue<string> | string;
  progress: MotionValue<number>;
}) {
  const ref = useRef<SVGPathElement | null>(null);
  const cacheRef = useRef({
    len: 0,
    d: "",
    full: false,
    dash: "",
  });
  const opacity = useTransform(
    progress,
    [FORK_DRAW_UNTIL, FORK_DRAW_UNTIL + 0.012],
    [0, 1],
    { clamp: true }
  );
  const dIsMotion = typeof d !== "string";
  const dMotion = (dIsMotion ? d : progress) as MotionValue<string | number>;

  const applyDash = (p: number) => {
    const el = ref.current;
    if (!el) return;
    // Opacity hides the stem until the fork window — skip getTotalLength
    // and attribute writes for the long arm-draw stretch of the runway.
    if (p < FORK_DRAW_UNTIL) {
      if (!cacheRef.current.full && cacheRef.current.dash === "") return;
      cacheRef.current.full = false;
      cacheRef.current.dash = "";
      el.style.strokeDasharray = "";
      el.style.strokeDashoffset = "";
      return;
    }
    const dAttr = el.getAttribute("d") ?? "";
    const cache = cacheRef.current;
    if (dAttr !== cache.d) {
      cache.d = dAttr;
      cache.len = el.getTotalLength();
      cache.full = false;
      cache.dash = "";
    }
    const len = cache.len;
    if (!(len > 0)) return;
    const t = Math.min(
      1,
      Math.max(0, (p - FORK_DRAW_UNTIL) / (1 - FORK_DRAW_UNTIL))
    );
    if (t >= 1) {
      if (cache.full) return;
      cache.full = true;
      cache.dash = "";
      // Prefer style clears over removeAttribute — one write path, no
      // double attribute+style thrash on every fully-drawn frame.
      el.style.strokeDasharray = "none";
      el.style.strokeDashoffset = "0";
      return;
    }
    cache.full = false;
    // Quantize dash to ~0.25px so tiny progress deltas don't rewrite style.
    const drawn = Math.round(len * t * 4) / 4;
    const dash = `${drawn} ${len}`;
    if (dash === cache.dash) return;
    cache.dash = dash;
    // Grow from path start (crotch) toward end (hub).
    el.style.strokeDasharray = dash;
    el.style.strokeDashoffset = "0";
  };

  useLayoutEffect(() => {
    applyDash(progress.get());
  }, [progress]);

  useMotionValueEvent(progress, "change", applyDash);
  useMotionValueEvent(dMotion, "change", () => {
    if (dIsMotion) {
      cacheRef.current.d = "";
      applyDash(progress.get());
    }
  });

  return (
    <motion.path
      ref={ref}
      d={d}
      fill="none"
      stroke={LINE_STROKE}
      strokeWidth={2}
      strokeLinecap="round"
      style={{ opacity }}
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
  unstickProgress,
  centerSlowY,
}: {
  unstickY: MotionValue<string>;
  unstickProgress: MotionValue<number>;
  centerSlowY: MotionValue<string>;
}) {
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useLabScroll();
  const lineProgress = useStaggeredLineProgress(scrollYProgress);
  const stemProgress = useStemProgress(lineProgress);

  // Same innermost ring lift so black hub stays locked on DISC_CY.
  const hubLockY = useInnermostRingLift(scrollYProgress, reduceMotion);
  const hubCircleOpacity = useHubCircleOpacity(
    scrollYProgress,
    !!reduceMotion
  );
  /** Stem tip tracks hub through unstick — fades after first expand card opens. */
  const chromeExitOpacity = useTransform(scrollYProgress, (p) => {
    if (reduceMotion) return 1;
    return hubExpandStemOpacityAt(p);
  });

  // Tip at hub rim after chromeLift (STEM_LIFT_SVG ≈ 58, not the old 105).
  const stemHubY = STEM_HUB_Y + STEM_LIFT_SVG;
  const mapFrameRef = useRef<HTMLDivElement | null>(null);
  const chromeLayerRef = useRef<HTMLDivElement | null>(null);
  /** Live SVG stretch from measured map px — keeps tip on hub when px-cap binds. */
  const stemStretchSvg = useMotionValue(STEM_UNSTICK_SVG_FALLBACK);

  useLayoutEffect(() => {
    const el = mapFrameRef.current;
    if (!el) return;
    let raf = 0;
    const measure = () => {
      // offsetHeight avoids getBoundingClientRect layout thrash on resize.
      const mapHPx = el.offsetHeight;
      const viewportHPx = window.innerHeight;
      const next = stemUnstickSvgFromMapPx(mapHPx, viewportHPx, VB.h);
      if (next > 0 && next !== stemStretchSvg.get()) stemStretchSvg.set(next);
    };
    const schedule = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        measure();
      });
    };
    measure();
    const ro = new ResizeObserver(schedule);
    ro.observe(el);
    window.addEventListener("resize", schedule, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("resize", schedule);
    };
  }, [stemStretchSvg]);

  // Once chrome has fully exited, skip painting card shadows / masks / SVG.
  useMotionValueEvent(chromeExitOpacity, "change", (o) => {
    const el = chromeLayerRef.current;
    if (!el) return;
    const skip = o < 0.02;
    const next = skip ? "true" : "false";
    if (el.dataset.labPaintSkip === next) return;
    el.dataset.labPaintSkip = next;
  });

  /**
   * One continuous stem on the forks' layer: V merge → hub rim.
   * Stretch extends the BOTTOM as chrome unsticks so the tip tracks the hub
   * (hub rides centre-slow; path rides unstick with forks). Amount is
   * measured map-px → SVG so a fixed dvh constant cannot leave the tip short.
   */
  const stemBaseD = `M645 ${STEM_TOP_Y}V${stemHubY}`;
  const stemD = useTransform(
    [unstickProgress, stemStretchSvg],
    (latest: number[]) => {
      const eased = latest[0] ?? 0;
      const stretch = latest[1] ?? STEM_UNSTICK_SVG_FALLBACK;
      if (reduceMotion || eased <= 0) return stemBaseD;
      const t = stemStretchAt(eased);
      const bottom = stemHubY + stretch * t;
      return `M645 ${STEM_TOP_Y}V${bottom}`;
    }
  );

  const hubFrac = HUB_Y / VB.h;
  const mapH = `min(${48 * MAP_SCALE}dvh, calc((100vw - 32px) * ${VB.h} / ${VB.w} * ${MAP_SCALE}), ${430 * MAP_SCALE}px)`;
  const mapFrameStyle = {
    height: mapH,
    width: `calc(${mapH} * ${VB.w} / ${VB.h})`,
    top: `calc(${SETTLE_HUB_FRAC * 100}dvh - ${hubFrac} * ${mapH})`,
  } as CSSProperties;

  // Title + cards + lines + nodes + tags share one CSS lift (hub disc stays).
  const chromeLiftStyle = {
    transform: `translateY(-${TITLE_CARDS_EXTRA_UP_PX}px)`,
  } as CSSProperties;

  const cardKeys = ["tl", "tr", "bl", "br"] as const;

  return (
    <div className="absolute inset-0 hidden md:block">
      {/*
        Composition chrome — forks + ONE continuous stem (same SVG / transform),
        chevrons, Lab core, arms, cards. Stem never on a second GPU layer.
      */}
      <motion.div
        ref={chromeLayerRef}
        className="absolute inset-0 z-[1] lab-gpu-root lab-gpu-layer"
        data-lab-paint-skip="false"
        style={
          reduceMotion
            ? undefined
            : { y: unstickY, opacity: chromeExitOpacity, translateZ: 0 }
        }
      >
        <motion.div
          className="absolute inset-0"
          style={reduceMotion ? undefined : { y: hubLockY }}
        >
          <div
            ref={mapFrameRef}
            className="absolute left-1/2 -translate-x-1/2"
            style={mapFrameStyle}
            data-lab-map-frame
          >
            <div
              className="absolute inset-0 overflow-visible"
              style={chromeLiftStyle}
            >
              {/*
                Synthetic side plates under connectors/reals. Skewed columns
                + mask-based centre-distance fade (see SYNTH_CARDS). Left: 3
                dummies. No element opacity — mask keeps real chrome shadows.
              */}
              {SYNTH_CARDS.map((card, i) => {
                const pad = SYNTH_SHADOW_PAD_PX;
                return (
                <div
                  key={card.id}
                  className="pointer-events-none absolute box-border"
                  style={{
                    left: `calc(${(card.x / VB.w) * 100}% - ${pad}px)`,
                    top: `calc(${(card.y / VB.h) * 100}% - ${pad}px)`,
                    width: `calc(${(card.w / VB.w) * 100}% + ${pad * 2}px)`,
                    height: `calc(${(card.h / VB.h) * 100}% + ${pad * 2}px)`,
                    padding: pad,
                    WebkitMaskImage: card.mask,
                    maskImage: card.mask,
                    WebkitMaskSize: "100% 100%",
                    maskSize: "100% 100%",
                    WebkitMaskRepeat: "no-repeat",
                    maskRepeat: "no-repeat",
                    zIndex: 0,
                  }}
                >
                  <motion.div
                    className="relative h-full w-full"
                    custom={i}
                    variants={CARD_ENTRANCE_NO_Y}
                    initial={reduceMotion ? false : "hidden"}
                    animate="show"
                  >
                    <SynthCard tone={card.tone} />
                  </motion.div>
                </div>
                );
              })}

              {/* Forks + continuous stem + all arms in ONE SVG (fewer layers). */}
              <svg
                className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-visible"
                viewBox={`0 0 ${VB.w} ${VB.h}`}
                fill="none"
                aria-hidden="true"
                style={{ overflow: "visible" }}
              >
                {BRANCHES.map((branch) => (
                  <ArmStroke
                    key={`arm-${branch.pill}`}
                    d={ARM[branch.arm]}
                    progress={lineProgress[branch.arm]!}
                    reduced={!!reduceMotion}
                  />
                ))}
                <ConnectorStroke
                  d={FORK.left}
                  progress={stemProgress}
                  reduced={!!reduceMotion}
                />
                <ConnectorStroke
                  d={FORK.right}
                  progress={stemProgress}
                  reduced={!!reduceMotion}
                />
                {reduceMotion ? (
                  <path
                    d={stemBaseD}
                    fill="none"
                    stroke={LINE_STROKE}
                    strokeWidth={2}
                    strokeLinecap="round"
                  />
                ) : (
                  <StemStroke d={stemD} progress={stemProgress} />
                )}
              </svg>

              <Slot {...JUNCTION.left} z={2}>
                <FadeIn
                  progress={stemProgress}
                  revealAt={T_NODE_REVEAL_AT}
                  reduced={!!reduceMotion}
                >
                  <JunctionNode chevron="left" />
                </FadeIn>
              </Slot>
              <Slot {...JUNCTION.right} z={2}>
                <FadeIn
                  progress={stemProgress}
                  revealAt={T_NODE_REVEAL_AT}
                  reduced={!!reduceMotion}
                >
                  <JunctionNode chevron="right" />
                </FadeIn>
              </Slot>
              <Slot {...JUNCTION.down} z={2}>
                <FadeIn
                  progress={stemProgress}
                  revealAt={STEM_NODE_REVEAL_AT}
                  reduced={!!reduceMotion}
                >
                  <JunctionNode chevron="down" />
                </FadeIn>
              </Slot>

              {/*
                Opaque Lab core on composition — continuous stem runs under
                the pill; no path gap. Stroke only hidden by the fill.
              */}
              <Slot {...PILL.hub} z={5}>
                <FadeIn
                  progress={stemProgress}
                  revealAt={HUB_PILL_REVEAL_AT}
                  reduced={!!reduceMotion}
                >
                  <div className="lab-pill pointer-events-auto flex h-full w-full items-center justify-center rounded-[10px] tracking-[-0.015em]">
                    Lab core
                  </div>
                </FadeIn>
              </Slot>

              {/*
                One group per branch: arm + side tag + card.
                Shared chromeLiftStyle keeps paths glued to cards.
              */}
              {BRANCHES.map((branch) => {
                const cardKey = cardKeys[branch.card]!;
                const card = CARD[cardKey];
                const pill = PILL[branch.pill];
                const meta = SIDE_PILL_META[branch.pill];
                return (
                  <div key={branch.pill} className="absolute inset-0">
                    <div
                      className="absolute z-[2]"
                      style={{
                        left: `${(pill.x / VB.w) * 100}%`,
                        top: `${(pill.y / VB.h) * 100}%`,
                        width: `${(pill.w / VB.w) * 100}%`,
                        height: `${(pill.h / VB.h) * 100}%`,
                      }}
                    >
                      <PillWipeReveal
                        progress={lineProgress[branch.arm]!}
                        pill={branch.pill}
                        reduced={!!reduceMotion}
                        icon={pillIcon(meta.icon)}
                        label={meta.label}
                      />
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
                        className="relative h-full w-full"
                        custom={branch.card}
                        variants={CARD_ENTRANCE_NO_Y}
                        initial={reduceMotion ? false : "hidden"}
                        animate="show"
                        aria-label={CARD_ARIA[cardKey]}
                      >
                        {cardKey === "tl" ? (
                          <LeftCardArt panel="top" />
                        ) : cardKey === "bl" ? (
                          <LeftCardArt panel="bottom" />
                        ) : cardKey === "tr" ? (
                          <RightCardArt panel="top" />
                        ) : cardKey === "br" ? (
                          <RightCardArt panel="bottom" />
                        ) : null}
                      </motion.div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Black hub disc — centre-slow with stem; above chrome so it stays on DISC_CY.
          After deep scroll the disc fades as HubExpandCard morphs into the square. */}
      <motion.div
        className="pointer-events-none absolute inset-0 z-[2] lab-gpu-root lab-gpu-layer"
        style={reduceMotion ? undefined : { y: centerSlowY, translateZ: 0 }}
      >
        <motion.div
          className="absolute inset-0"
          style={reduceMotion ? undefined : { y: hubLockY }}
        >
          <div
            className="absolute left-1/2 -translate-x-1/2"
            style={mapFrameStyle}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <motion.img
              src="/lab-mind-map-base.svg"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full select-none"
              draggable={false}
              style={
                reduceMotion ? undefined : { opacity: hubCircleOpacity }
              }
            />
            <HubExpandCard
              scrollYProgress={scrollYProgress}
              reduced={!!reduceMotion}
            />
          </div>
        </motion.div>
      </motion.div>

      {/* Pre-expand stem copy — L then R word reveal; expand gated until done. */}
      <PreExpandStemCopy
        scrollYProgress={scrollYProgress}
        reduced={!!reduceMotion}
      />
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
          {
            icon: <IconShield />,
            label: "Data privacy",
            cardKey: "tl" as const,
            left: "top" as const,
            right: null,
            height: CARD.tl.h,
          },
          {
            icon: <IconOrbit />,
            label: "Operators stay in control",
            cardKey: "bl" as const,
            left: "bottom" as const,
            right: null,
            height: CARD.bl.h,
          },
          {
            icon: <IconSpark />,
            label: "Early warning system",
            cardKey: "tr" as const,
            left: null,
            right: "top" as const,
            height: CARD.tr.h,
          },
          {
            icon: <IconLayers />,
            label: "Calibration",
            cardKey: "br" as const,
            left: null,
            right: "bottom" as const,
            height: CARD.br.h,
          },
        ] as const
      ).map((pill, i) => (
        <div key={pill.label} className="flex w-full flex-col items-center gap-4">
          <div className="w-full max-w-[220px]">
            <div className="lab-pill inline-flex w-full items-center justify-center gap-1.5 px-3">
              <span className="lab-pill-icon" aria-hidden="true">
                {pill.icon}
              </span>
              <span className="text-center leading-tight">{pill.label}</span>
            </div>
          </div>
          <motion.div
            className="relative mx-auto"
            style={{ width: pill.height, height: pill.height }}
            custom={i}
            variants={CARD_ENTRANCE_NO_Y}
            initial={reduceMotion ? false : "hidden"}
            animate="show"
            aria-label={CARD_ARIA[pill.cardKey]}
          >
            {pill.left ? <LeftCardArt panel={pill.left} /> : null}
            {pill.right ? <RightCardArt panel={pill.right} /> : null}
          </motion.div>
        </div>
      ))}
    </div>
  );
}

export function LabMindMap({
  unstickY,
  unstickProgress,
  centerSlowY,
}: {
  unstickY: MotionValue<string>;
  unstickProgress: MotionValue<number>;
  centerSlowY: MotionValue<string>;
}) {
  return (
    <section
      id="lab-map"
      aria-label="Lab themes"
      className="absolute inset-0 z-[2]"
    >
      <DesktopMap
        unstickY={unstickY}
        unstickProgress={unstickProgress}
        centerSlowY={centerSlowY}
      />
      <div className="absolute inset-x-0 top-[120px] bottom-4 overflow-y-auto md:hidden">
        <MobileStack />
      </div>
    </section>
  );
}
