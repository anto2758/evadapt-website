"use client";

import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";

import { useInnermostRingLift } from "@/components/concentric-circles-background";

import { useLabScroll } from "./lab-scroll";
import {
  LINE_SCROLL,
  SETTLE_HUB_FRAC,
  stemStretchAt,
  TITLE_CARDS_EXTRA_UP_PX,
} from "./lab-timing";

/**
 * Vertical stem split/join: chrome stub (forks' layer) owns merge → deep
 * vertical; centre-slow lower tops BELOW the merge inside that stub so the
 * seam is a long pure-vertical overlap — never the curve crotch. Stub runs
 * under Lab core (opaque pill hides it); overlap stays continuous so
 * merge V → mid chevron → lower stem show ZERO gaps. Fork curves never morph.
 */
const STEM_HUB_Y = 402; // HUB_Y (416) − hub radius (14)
const STEM_MERGE_Y = 215.5;
/**
 * Chrome stub length below merge (pure vertical). Past Lab core bottom
 * (pill y=356 h=30 → 386) so stub + lower keep continuous underbelly cover.
 */
const STEM_STUB_DEPTH = 180;
/**
 * Double-drawn vertical length. Lower rest top = stubEnd − overlap ≈ 24px
 * below merge — pure vertical join, long overlap through chevron + Lab core.
 */
const STEM_JOIN_OVERLAP = 156;
/** Stub also bites UP into the fork curves so the V crotch has no hairline gap. */
const STEM_FORK_OVERLAP = 18;
const STEM_STUB_END_Y = STEM_MERGE_Y + STEM_STUB_DEPTH;
const STEM_STUB_TOP_Y = STEM_MERGE_Y - STEM_FORK_OVERLAP;
/** Lower tops here at rest — below merge, deep inside the stub. */
const STEM_LOWER_REST_TOP = STEM_STUB_END_Y - STEM_JOIN_OVERLAP;
const MAP_SCALE = 1.18;
/**
 * Map frame height as dvh (see mapH below). Full unstick is −100vh; convert
 * that screen travel into SVG units so the stem tip stays glued to the fork.
 */
const MAP_H_DVH = 48 * MAP_SCALE;
const STEM_UNSTICK_SVG = (100 / MAP_H_DVH) * 490;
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
 * Card rects — heights match native PNG face aspect (no stretch).
 * Arms hit the right edge near each face’s vertical mid.
 */
const CARD = {
  tl: { x: 10, y: 1, w: 299, h: 146 },
  tr: { x: 981, y: 1, w: 299, h: 168 },
  bl: { x: 10.5, y: 193.5, w: 298, h: 179 },
  br: { x: 981.5, y: 193.5, w: 298, h: 176 },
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
 * Fork only (T-curves from merge outward). Vertical stem is separate — never
 * scale/morph these paths. Draw reverse via pathOffset (arm tip → merge).
 */
const FORK = {
  left: "M645 215.5C645 198.931 631.569 185.5 615 185.5H532",
  right: "M645 215.5C645 198.931 658.431 185.5 675 185.5H758",
} as const;

/** Arm only: T-end → card. Lives inside the per-branch shared transform group. */
const ARM: readonly [string, string, string, string] = [
  // 0 BL — Purpose (card right = 10.5+298)
  "M532 185.5C515.431 185.5 502 198.931 502 215.5V260C502 276.569 488.569 290 472 290H308.5",
  // 1 TL — Runs (card right = 10+299)
  "M532.002 185.5C515.433 185.5 502.002 172.069 502.002 155.5V110.5C502.002 93.9315 488.57 80.5 472.002 80.5H309",
  // 2 BR — Guards
  "M758 185.5C774.569 185.5 788 198.931 788 215.5V260C788 276.569 801.431 290 818 290H979",
  // 3 TR — Explore
  "M757.001 185.5C773.57 185.5 787.001 172.069 787.001 155.5V112C787.001 95.4314 800.433 82 817.001 82H980.5",
];

/**
 * Per-branch pack: connector arm + side pill + card share one transform.
 * cardKey indexes CARD / cardKeys; pill indexes SIDE_PILLS by key.
 */
/**
 * Per-branch pack. wipe: stroke direction past the tag (card → hub).
 * Left arms draw L→R; right arms draw R→L.
 */
const BRANCHES = [
  { arm: 0 as const, card: 2, pill: "purpose" as const, wipe: "ltr" as const },
  { arm: 1 as const, card: 0, pill: "runs" as const, wipe: "ltr" as const },
  { arm: 2 as const, card: 3, pill: "guards" as const, wipe: "rtl" as const },
  { arm: 3 as const, card: 1, pill: "explore" as const, wipe: "rtl" as const },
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
 * Side-tag wipe windows (line progress). Measured so wipe starts when the
 * reverse-drawn arm tip hits the pill's card-side edge, and finishes ~12%
 * sooner than tip exit — wipe catches up if the stroke overshoots.
 *   ltr (Runs/Purpose): tip enters ~0.059, exits ~0.238
 *   rtl (Explore/Guards): tip enters ~0.074, exits ~0.268
 */
const PILL_WIPE = {
  ltr: { start: 0.06, end: 0.22 },
  rtl: { start: 0.075, end: 0.245 },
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
 * Raster cards — PNGs include Anton's layered drop shadow. Face aligns to
 * CARD; shadow bleeds outside. Sized with object-fit:contain so art scales
 * uniformly (never squish/stretch) when the slot aspect drifts.
 */
type CardPngSpec = {
  src: string;
  /** Design-unit face size inside the shadow box. */
  face: { w: number; h: number };
  /** Absolute shadow pads (design units). */
  pad: { l: number; t: number; r: number; b: number };
};

const LEFT_CARD_PNG = {
  top: {
    src: "/lab-left-card-top.png",
    face: { w: 298, h: 146 },
    pad: { l: 10.5, t: 5.5, r: 10.5, b: 15.5 },
  },
  bottom: {
    src: "/lab-left-card-bottom.png",
    face: { w: 299, h: 179 },
    pad: { l: 10, t: 5, r: 10, b: 15 },
  },
} as const satisfies Record<string, CardPngSpec>;

const RIGHT_CARD_PNG = {
  top: {
    src: "/lab-right-card-top.png",
    face: { w: 299, h: 168 },
    pad: { l: 10, t: 5, r: 10, b: 15 },
  },
  bottom: {
    src: "/lab-right-card-bottom.png",
    face: { w: 298, h: 176 },
    pad: { l: 10.5, t: 5.5, r: 10.5, b: 15.5 },
  },
} as const satisfies Record<string, CardPngSpec>;

/**
 * Card copy. TL “Data privacy” is baked into the PNG — keep it, don’t overlay.
 * Other three fill empty white halves to match that typography.
 */
const CARD_COPY = {
  tl: {
    title: "Data privacy",
    support: "Keep your data locally or on EU servers",
    side: "right" as const,
    icon: "database" as const,
    baked: true,
  },
  bl: {
    title: "Operators stay in control",
    support: "Approve every action before it runs",
    side: "left" as const,
    icon: "gauge" as const,
    baked: false,
  },
  tr: {
    title: "Early warning system",
    support: "Spot drift before it becomes downtime",
    side: "right" as const,
    icon: "bell" as const,
    baked: false,
  },
  br: {
    title: "Calibration",
    support: "Keep every reading true to the plant",
    side: "left" as const,
    icon: "sliders" as const,
    baked: false,
  },
} as const;

function CardArt({ spec }: { spec: CardPngSpec }) {
  const { src, face, pad } = spec;
  const shadowW = face.w + pad.l + pad.r;
  const shadowH = face.h + pad.t + pad.b;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      aria-hidden="true"
      draggable={false}
      className="pointer-events-none absolute max-w-none select-none"
      style={{
        left: `${(-pad.l / face.w) * 100}%`,
        top: `${(-pad.t / face.h) * 100}%`,
        width: `${(shadowW / face.w) * 100}%`,
        height: `${(shadowH / face.h) * 100}%`,
        objectFit: "contain",
        objectPosition: "center top",
      }}
    />
  );
}

function LeftCardArt({ panel }: { panel: keyof typeof LEFT_CARD_PNG }) {
  return <CardArt spec={LEFT_CARD_PNG[panel]} />;
}

function RightCardArt({ panel }: { panel: keyof typeof RIGHT_CARD_PNG }) {
  return <CardArt spec={RIGHT_CARD_PNG[panel]} />;
}

function CardCopyIcon({ kind }: { kind: (typeof CARD_COPY)[keyof typeof CARD_COPY]["icon"] }) {
  const common = {
    width: 18,
    height: 18,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.6,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };
  if (kind === "database") {
    return (
      <svg {...common}>
        <ellipse cx="12" cy="5" rx="8" ry="3" />
        <path d="M4 5v6c0 1.7 3.6 3 8 3s8-1.3 8-3V5" />
        <path d="M4 11v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6" />
      </svg>
    );
  }
  if (kind === "gauge") {
    return (
      <svg {...common}>
        <path d="M12 15V9" />
        <path d="M12 3a9 9 0 0 1 9 9 9 9 0 0 1-4.2 7.6" />
        <path d="M3.4 14A9 9 0 0 1 12 3" />
        <circle cx="12" cy="15" r="1.2" fill="currentColor" stroke="none" />
      </svg>
    );
  }
  if (kind === "bell") {
    return (
      <svg {...common}>
        <path d="M6.5 9a5.5 5.5 0 0 1 11 0c0 6 2.5 7.5 2.5 7.5H4S6.5 15 6.5 9" />
        <path d="M10 19a2 2 0 0 0 4 0" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path d="M4 7h10" />
      <path d="M16 7h4" />
      <circle cx="14" cy="7" r="2" />
      <path d="M4 17h4" />
      <path d="M10 17h10" />
      <circle cx="10" cy="17" r="2" />
    </svg>
  );
}

function CardCopy({
  cardKey,
}: {
  cardKey: keyof typeof CARD_COPY;
}) {
  const copy = CARD_COPY[cardKey];
  if (copy.baked) return null;
  return (
    <div
      className={`lab-map-card-copy lab-map-card-copy--${copy.side}`}
      aria-hidden="false"
    >
      <span className="lab-map-card-copy__icon">
        <CardCopyIcon kind={copy.icon} />
      </span>
      <p className="lab-map-card-copy__title">{copy.title}</p>
      <p className="lab-map-card-copy__support">{copy.support}</p>
    </div>
  );
}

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

const PILL_SHELL_CLASS =
  "pointer-events-auto flex h-full w-full items-center justify-center gap-1.5 rounded-[10px] border border-white/95 bg-gradient-to-b from-white to-[#f5f8fc] text-[11px] font-medium tracking-[-0.01em] text-[#2a3442] shadow-[0_1px_0_rgba(255,255,255,0.9)_inset,0_6px_16px_rgba(70,100,140,0.08),0_1px_2px_rgba(40,60,90,0.04)]";

/**
 * Side tag: wipe the opaque shell with the stroke (L→R / R→L), then fade
 * icon+label only once the pill is fully revealed — never fade the shell
 * while the line draws behind.
 */
function PillWipeReveal({
  progress,
  wipe,
  reduced,
  icon,
  label,
}: {
  progress: MotionValue<number>;
  wipe: "ltr" | "rtl";
  reduced: boolean;
  icon: ReactNode;
  label: string;
}) {
  const { start, end } = PILL_WIPE[wipe];
  const clipPath = useTransform(progress, (p) => {
    if (p <= start) {
      return wipe === "ltr"
        ? "inset(0 100% 0 0)"
        : "inset(0 0 0 100%)";
    }
    if (p >= end) return "inset(0 0 0 0)";
    const t = (p - start) / (end - start);
    const hidden = (1 - t) * 100;
    return wipe === "ltr"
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
  const opacity = useTransform(
    progress,
    [0, 0.012],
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
 * Post-merge vertical. Framer `pathLength` + `pathOffset` (pathLength="1" /
 * dasharray "1 1") desyncs under viewBox scale on pure-vertical strokes and
 * can open visible seams. Drive dasharray from getTotalLength() in SVG user
 * units; clear dashes when fully drawn (draw from path end → start).
 */
function StemStroke({
  d,
  progress,
}: {
  d: MotionValue<string> | string;
  progress: MotionValue<number>;
}) {
  const ref = useRef<SVGPathElement | null>(null);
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
    const len = el.getTotalLength();
    if (!(len > 0)) return;
    const t = Math.min(
      1,
      Math.max(0, (p - FORK_DRAW_UNTIL) / (1 - FORK_DRAW_UNTIL))
    );
    if (t >= 1) {
      el.removeAttribute("stroke-dasharray");
      el.removeAttribute("stroke-dashoffset");
      el.style.strokeDasharray = "";
      el.style.strokeDashoffset = "";
      return;
    }
    el.setAttribute("stroke-dasharray", `${len * t} ${len}`);
    el.setAttribute("stroke-dashoffset", `${-len * (1 - t)}`);
    el.style.strokeDasharray = "";
    el.style.strokeDashoffset = "";
  };

  useLayoutEffect(() => {
    applyDash(progress.get());
  });

  useMotionValueEvent(progress, "change", applyDash);
  useMotionValueEvent(dMotion, "change", () => {
    if (dIsMotion) applyDash(progress.get());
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

  // Tip at hub rim after chromeLift (STEM_LIFT_SVG ≈ 58, not the old 105).
  const stemHubY = STEM_HUB_Y + STEM_LIFT_SVG;
  /** Chrome stub: above-merge → deep vertical — same transform as forks (T sealed). */
  const stemStubD = `M645 ${STEM_STUB_TOP_Y}V${STEM_STUB_END_Y}`;
  /**
   * Centre-slow lower: hub → restTop (well below merge, inside stub).
   * Overlap with stub is STEM_JOIN_OVERLAP of pure vertical. Stretch moves
   * top continuously from restTop toward merge − unstick travel — so the
   * seam stays on the overlapping vertical, never a jump at the crotch.
   */
  const stemLowerBaseD = `M645 ${stemHubY}V${STEM_LOWER_REST_TOP}`;
  const stemLowerD = useTransform(unstickProgress, (eased) => {
    if (reduceMotion || eased <= 0) return stemLowerBaseD;
    const t = stemStretchAt(eased);
    // t=0 → STEM_LOWER_REST_TOP; t=1 → STEM_MERGE_Y − STEM_UNSTICK_SVG
    const top =
      STEM_LOWER_REST_TOP -
      (STEM_LOWER_REST_TOP - STEM_MERGE_Y + STEM_UNSTICK_SVG) * t;
    return `M645 ${stemHubY}V${top}`;
  });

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
        Centre-slow lower stem — hub → restTop (below merge), stretches under
        Lab core / chevrons. Long vertical overlap with chrome stub hides seams.
      */}
      <motion.div
        className="pointer-events-none absolute inset-0 z-0 lab-gpu-layer"
        style={reduceMotion ? undefined : { y: centerSlowY }}
      >
        <motion.div
          className="absolute inset-0 lab-gpu-layer"
          style={reduceMotion ? undefined : { y: hubLockY }}
        >
          <div
            className="absolute left-1/2 -translate-x-1/2 lab-gpu-layer"
            style={mapFrameStyle}
          >
            <div className="absolute inset-0 lab-gpu-layer" style={chromeLiftStyle}>
              <svg
                className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
                viewBox={`0 0 ${VB.w} ${VB.h}`}
                fill="none"
                aria-hidden="true"
                style={{ overflow: "visible" }}
              >
                {reduceMotion ? (
                  <path
                    d={stemLowerBaseD}
                    fill="none"
                    stroke={LINE_STROKE}
                    strokeWidth={2}
                    strokeLinecap="round"
                  />
                ) : (
                  <StemStroke d={stemLowerD} progress={stemProgress} />
                )}
              </svg>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/*
        Composition chrome — forks + deep stem stub (T sealed), chevrons,
        Lab core, arms, cards. Stub owns merge→deep vertical; overlaps lower.
      */}
      <motion.div
        className="absolute inset-0 z-[1] lab-gpu-layer"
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
            <div className="absolute inset-0 lab-gpu-layer" style={chromeLiftStyle}>
              {/* Forks + vertical stub (merge→deep). Never stretch forks. */}
              <svg
                className="pointer-events-none absolute inset-0 h-full w-full overflow-visible lab-gpu-layer"
                viewBox={`0 0 ${VB.w} ${VB.h}`}
                fill="none"
                aria-hidden="true"
              >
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
                    d={stemStubD}
                    fill="none"
                    stroke={LINE_STROKE}
                    strokeWidth={2}
                    strokeLinecap="round"
                  />
                ) : (
                  <StemStroke d={stemStubD} progress={stemProgress} />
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
                  <div
                    key={branch.pill}
                    className="absolute inset-0 lab-gpu-layer"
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
                      <PillWipeReveal
                        progress={lineProgress[branch.arm]!}
                        wipe={branch.wipe}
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
                        className="lab-map-card lab-map-card--art relative h-full w-full"
                        custom={branch.card}
                        variants={CARD_ENTRANCE_NO_Y}
                        initial={reduceMotion ? false : "hidden"}
                        animate="show"
                        aria-label={`${CARD_COPY[cardKey].title}. ${CARD_COPY[cardKey].support}`}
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
                        <CardCopy cardKey={cardKey} />
                      </motion.div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Black hub disc — centre-slow with stem; above chrome so it stays on DISC_CY. */}
      <motion.div
        className="pointer-events-none absolute inset-0 z-[2] lab-gpu-layer"
        style={reduceMotion ? undefined : { y: centerSlowY }}
      >
        <motion.div
          className="absolute inset-0 lab-gpu-layer"
          style={reduceMotion ? undefined : { y: hubLockY }}
        >
          <div
            className="absolute left-1/2 -translate-x-1/2 lab-gpu-layer"
            style={mapFrameStyle}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/lab-mind-map-base.svg"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full select-none"
              draggable={false}
            />
          </div>
        </motion.div>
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
          {
            icon: <IconLayers />,
            label: "Runs",
            cardKey: "tl" as const,
            left: "top" as const,
            right: null,
            height: CARD.tl.h,
          },
          {
            icon: <IconOrbit />,
            label: "Purpose",
            cardKey: "bl" as const,
            left: "bottom" as const,
            right: null,
            height: CARD.bl.h,
          },
          {
            icon: <IconSpark />,
            label: "Explore",
            cardKey: "tr" as const,
            left: null,
            right: "top" as const,
            height: CARD.tr.h,
          },
          {
            icon: <IconShield />,
            label: "Guards",
            cardKey: "br" as const,
            left: null,
            right: "bottom" as const,
            height: CARD.br.h,
          },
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
            className="lab-map-card lab-map-card--art relative w-full"
            style={{ height: pill.height }}
            custom={i}
            variants={CARD_ENTRANCE_NO_Y}
            initial={reduceMotion ? false : "hidden"}
            animate="show"
            aria-label={`${CARD_COPY[pill.cardKey].title}. ${CARD_COPY[pill.cardKey].support}`}
          >
            {pill.left ? <LeftCardArt panel={pill.left} /> : null}
            {pill.right ? <RightCardArt panel={pill.right} /> : null}
            <CardCopy cardKey={pill.cardKey} />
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
