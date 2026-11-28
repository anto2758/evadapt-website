"use client";

import type { ReactNode } from "react";

/**
 * Orthogonal Manhattan path with smooth 90° fillet corners (circular arcs).
 */
function filletPath(
  points: Array<[number, number]>,
  radius: number
): string {
  if (points.length < 2) return "";
  if (points.length === 2) {
    const [[x0, y0], [x1, y1]] = points;
    return `M ${x0} ${y0} L ${x1} ${y1}`;
  }

  let d = `M ${points[0][0]} ${points[0][1]}`;

  for (let i = 1; i < points.length - 1; i++) {
    const [px, py] = points[i - 1];
    const [cx, cy] = points[i];
    const [nx, ny] = points[i + 1];

    const inDx = Math.sign(cx - px);
    const inDy = Math.sign(cy - py);
    const outDx = Math.sign(nx - cx);
    const outDy = Math.sign(ny - cy);

    const inLen = Math.abs(cx - px) + Math.abs(cy - py);
    const outLen = Math.abs(nx - cx) + Math.abs(ny - cy);
    const r = Math.min(radius, inLen / 2, outLen / 2);

    const ax = cx - inDx * r;
    const ay = cy - inDy * r;
    const bx = cx + outDx * r;
    const by = cy + outDy * r;

    const cross = inDx * outDy - inDy * outDx;
    const sweep = cross > 0 ? 1 : 0;

    d += ` L ${ax} ${ay} A ${r} ${r} 0 0 ${sweep} ${bx} ${by}`;
  }

  const [lx, ly] = points[points.length - 1];
  d += ` L ${lx} ${ly}`;
  return d;
}

const STROKE = "#A8B8C9";
const STROKE_WIDTH = 1.5;
const FILLET = 28;

/**
 * Junctions-ref topology (authoritative line-ref-junctions.png):
 * hub → vertical into ^ (on stem) → short rise to T → L/R through < and >
 * → AFTER each side box, fork up+down → through pills → short stubs into cards.
 *
 * One shared coordinate box for SVG + HTML. Cards inset so edges never clip.
 */
const VB = { w: 1120, h: 520 };

/** Hub pulled up so the dot center stays above the fold. */
const HUB = { x: 560, y: 478 };
/** Center ^ sits on the stem, below the T (banking / junctions ref). */
const J_UP = { x: 560, y: 268 };
/** T junction — no chevron box; arms leave here. */
const T = { x: 560, y: 220 };

const CARD_W = 220;
const CARD_HW = CARD_W / 2;
const PILL_W = 100;
const PILL_HW = PILL_W / 2;
/** Short stub from pill outer edge to the open circle at the card face. */
const STUB = 20;
/** Open-circle radius — keep the whole ring outside the card so it stays visible. */
const ANCHOR_R = 4;

/** Card centers — inset so full cards stay inside the frame. */
const CARD_INSET = 48;
const CARD = {
  tl: { x: CARD_INSET + CARD_HW, y: 96 },
  bl: { x: CARD_INSET + CARD_HW, y: 360 },
  tr: { x: VB.w - CARD_INSET - CARD_HW, y: 96 },
  br: { x: VB.w - CARD_INSET - CARD_HW, y: 360 },
};

/** Pills sit just inboard of cards, same Y, short stub between. */
const PILL = {
  runs: {
    x: CARD.tl.x + CARD_HW + STUB + PILL_HW,
    y: CARD.tl.y,
  },
  purpose: {
    x: CARD.bl.x + CARD_HW + STUB + PILL_HW,
    y: CARD.bl.y,
  },
  explore: {
    x: CARD.tr.x - CARD_HW - STUB - PILL_HW,
    y: CARD.tr.y,
  },
  guards: {
    x: CARD.br.x - CARD_HW - STUB - PILL_HW,
    y: CARD.br.y,
  },
};

/**
 * Outer forks align with pill columns so the verticals pass through the pills.
 * Side chevrons sit on the horizontal spine, inboard of the forks ("pass
 * through the box, then branch").
 */
const FL = { x: PILL.runs.x, y: T.y };
const FR = { x: PILL.explore.x, y: T.y };
const JL = { x: FL.x + 56, y: T.y };
const JR = { x: FR.x - 56, y: T.y };

/**
 * Open circles sit just outside the card face (not under the card),
 * so the full ring is visible and appears to touch the edge.
 */
const ANCHOR = {
  tl: { x: CARD.tl.x + CARD_HW + ANCHOR_R, y: CARD.tl.y },
  bl: { x: CARD.bl.x + CARD_HW + ANCHOR_R, y: CARD.bl.y },
  tr: { x: CARD.tr.x - CARD_HW - ANCHOR_R, y: CARD.tr.y },
  br: { x: CARD.br.x - CARD_HW - ANCHOR_R, y: CARD.br.y },
};

const PATHS = {
  // Continuous vertical: hub → through ^ → into T.
  stem: filletPath(
    [
      [HUB.x, HUB.y - 40],
      [T.x, T.y],
    ],
    FILLET
  ),
  // T → through < → left fork.
  leftSpine: filletPath(
    [
      [T.x, T.y],
      [FL.x, FL.y],
    ],
    FILLET
  ),
  // T → through > → right fork.
  rightSpine: filletPath(
    [
      [T.x, T.y],
      [FR.x, FR.y],
    ],
    FILLET
  ),
  // After < : fork up → through Runs → stub into TL card.
  toTl: filletPath(
    [
      [FL.x, FL.y],
      [FL.x, PILL.runs.y],
      [ANCHOR.tl.x, ANCHOR.tl.y],
    ],
    FILLET
  ),
  // After < : fork down → through Purpose → BL card.
  toBl: filletPath(
    [
      [FL.x, FL.y],
      [FL.x, PILL.purpose.y],
      [ANCHOR.bl.x, ANCHOR.bl.y],
    ],
    FILLET
  ),
  // After > : fork up → through Explore → TR card.
  toTr: filletPath(
    [
      [FR.x, FR.y],
      [FR.x, PILL.explore.y],
      [ANCHOR.tr.x, ANCHOR.tr.y],
    ],
    FILLET
  ),
  // After > : fork down → through Guards → BR card.
  toBr: filletPath(
    [
      [FR.x, FR.y],
      [FR.x, PILL.guards.y],
      [ANCHOR.br.x, ANCHOR.br.y],
    ],
    FILLET
  ),
};

function Anchor({ x, y }: { x: number; y: number }) {
  return (
    <circle
      cx={x}
      cy={y}
      r={3.5}
      fill="#F7FAFC"
      stroke={STROKE}
      strokeWidth={1.25}
    />
  );
}

function Junction({
  x,
  y,
  dir,
}: {
  x: number;
  y: number;
  dir: "up" | "left" | "right";
}) {
  const chevron =
    dir === "up"
      ? "M -3.2 1.6 L 0 -2.2 L 3.2 1.6"
      : dir === "left"
        ? "M 1.6 -3.2 L -2.2 0 L 1.6 3.2"
        : "M -1.6 -3.2 L 2.2 0 L -1.6 3.2";

  return (
    <g transform={`translate(${x} ${y})`}>
      <rect
        x={-7}
        y={-7}
        width={14}
        height={14}
        rx={3.5}
        fill="#FBFCFE"
        stroke={STROKE}
        strokeWidth={1.2}
      />
      <path
        d={chevron}
        fill="none"
        stroke="#6B7C90"
        strokeWidth={1.35}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
}

function ConnectorSvg() {
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full"
      viewBox={`0 0 ${VB.w} ${VB.h}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid meet"
    >
      <g
        stroke={STROKE}
        strokeWidth={STROKE_WIDTH}
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      >
        <path d={PATHS.stem} />
        <path d={PATHS.leftSpine} />
        <path d={PATHS.rightSpine} />
        <path d={PATHS.toTl} />
        <path d={PATHS.toBl} />
        <path d={PATHS.toTr} />
        <path d={PATHS.toBr} />
      </g>

      <Junction x={J_UP.x} y={J_UP.y} dir="up" />
      <Junction x={JL.x} y={JL.y} dir="left" />
      <Junction x={JR.x} y={JR.y} dir="right" />

      {/* Only card-edge open circles — banking ref style. */}
      <Anchor x={ANCHOR.tl.x} y={ANCHOR.tl.y} />
      <Anchor x={ANCHOR.bl.x} y={ANCHOR.bl.y} />
      <Anchor x={ANCHOR.tr.x} y={ANCHOR.tr.y} />
      <Anchor x={ANCHOR.br.x} y={ANCHOR.br.y} />
    </svg>
  );
}

function GlassCard({
  className,
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div className={`lab-glass-card pointer-events-auto ${className ?? ""}`}>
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
    <div className="lab-pill pointer-events-auto inline-flex w-full items-center justify-center gap-1.5">
      <span className="lab-pill-icon" aria-hidden="true">
        {icon}
      </span>
      <span>{label}</span>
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

function CardSimulations() {
  return (
    <GlassCard className="w-full p-3">
      <div className="relative mb-2 h-[64px]">
        <div className="absolute inset-x-2 top-0.5 h-[50px] rounded-[14px] bg-[#EEF3F8]/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]" />
        <div className="absolute inset-x-3.5 top-2.5 h-[50px] rounded-[14px] bg-[#F4F7FB]/88 shadow-[0_8px_18px_rgba(70,100,140,0.05)]" />
        <div className="absolute inset-x-5 top-[18px] flex h-[50px] items-end justify-between rounded-[14px] bg-gradient-to-b from-white to-[#F2F6FA] px-2.5 pb-2 pt-1.5 shadow-[0_10px_22px_rgba(70,100,140,0.08)]">
          <div>
            <p className="text-[9px] font-medium uppercase tracking-[0.08em] text-[#8A97A8]">
              Seed
            </p>
            <p className="text-[12px] font-medium tracking-[-0.02em] text-[#1C2430]">
              World A
            </p>
          </div>
          <div className="rounded-full bg-[#1C2430] px-2 py-0.5 text-[9px] font-medium text-white">
            sim
          </div>
        </div>
      </div>
      <p className="text-[12px] font-medium tracking-[-0.02em] text-[#1C2430]">
        Simulations
      </p>
      <p className="mt-0.5 text-[11px] leading-snug text-[#6B7C90]">
        Controlled worlds for probing dynamics — placeholder theme.
      </p>
    </GlassCard>
  );
}

function CardWorldModels() {
  return (
    <GlassCard className="w-full p-3">
      <div className="mb-2 flex h-[64px] flex-col justify-center gap-1 px-0.5">
        <div className="self-start rounded-2xl bg-[#1C2430] px-2.5 py-1 text-[10px] font-medium text-white">
          Latent sketch
        </div>
        <div className="self-end rounded-2xl border border-white/80 bg-white/75 px-2.5 py-1 text-[10px] text-[#3A4656] shadow-[0_4px_12px_rgba(70,100,140,0.06)]">
          Rollout in the loop
        </div>
        <div className="flex items-center gap-1.5 self-start text-[#8A97A8]">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#E8EEF5] text-[10px]">
            ⌁
          </span>
          <span className="text-[10px]">State → next</span>
        </div>
      </div>
      <p className="text-[12px] font-medium tracking-[-0.02em] text-[#1C2430]">
        World models
      </p>
      <p className="mt-0.5 text-[11px] leading-snug text-[#6B7C90]">
        Compact predictors for imagined steps — lab direction, not a claim.
      </p>
    </GlassCard>
  );
}

function CardExplore() {
  return (
    <GlassCard className="w-full p-3">
      <div className="relative mb-2 h-[64px] overflow-hidden rounded-[14px] bg-gradient-to-b from-[#F8FBFE] to-[#EEF3F8] px-2.5 pt-2">
        <div className="absolute right-2 top-2 rounded-full bg-[#1C2430] px-1.5 py-0.5 text-[9px] font-medium text-white">
          Δ +0.4
        </div>
        <p className="text-[10px] text-[#8A97A8]">Holdout sketch</p>
        <p className="text-[18px] font-medium tracking-[-0.04em] text-[#1C2430]">
          0.82
        </p>
        <svg
          className="absolute inset-x-0 bottom-0 h-[28px] w-full"
          viewBox="0 0 220 40"
          fill="none"
          aria-hidden
        >
          <path
            d="M0 30 C 28 26, 40 18, 58 20 C 78 22, 88 10, 110 12 C 132 14, 142 24, 162 18 C 182 12, 198 8, 220 10"
            stroke="#7B93B0"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <circle cx="162" cy="18" r="3.2" fill="#1C2430" />
        </svg>
      </div>
      <p className="text-[12px] font-medium tracking-[-0.02em] text-[#1C2430]">
        Exploration
      </p>
      <p className="mt-0.5 text-[11px] leading-snug text-[#6B7C90]">
        Sample metrics for a run sketch — illustrative only.
      </p>
    </GlassCard>
  );
}

function CardSafety() {
  return (
    <GlassCard className="w-full overflow-hidden p-3 pb-0">
      <div className="mb-1 rounded-2xl bg-white/60 px-2.5 py-1.5 text-[10px] leading-snug text-[#3A4656] shadow-[0_4px_14px_rgba(70,100,140,0.05)]">
        Ready to probe failure modes in
      </div>
      <p className="text-[12px] font-medium tracking-[-0.02em] text-[#1C2430]">
        Safety themes
      </p>
      <p className="mt-0.5 text-[11px] leading-snug text-[#6B7C90]">
        Boundaries and held-out checks as a lab posture.
      </p>
      <div className="relative mx-auto mt-0.5 h-[48px] w-[110px]">
        <svg
          viewBox="0 0 140 64"
          className="h-full w-full"
          fill="none"
          aria-hidden
        >
          <path
            d="M18 60 A 52 52 0 0 1 122 60"
            stroke="#D5DEE8"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <path
            d="M18 60 A 52 52 0 0 1 96 18"
            stroke="#1C2430"
            strokeWidth="8"
            strokeLinecap="round"
          />
          <circle cx="70" cy="60" r="3.5" fill="#1C2430" />
        </svg>
      </div>
    </GlassCard>
  );
}

/** Position in the shared VB box — % of the aspect-locked map frame. */
function AbsoluteAt({
  x,
  y,
  z = 1,
  w,
  children,
}: {
  x: number;
  y: number;
  z?: number;
  w?: number;
  children: ReactNode;
}) {
  return (
    <div
      className="absolute"
      style={{
        left: `${(x / VB.w) * 100}%`,
        top: `${(y / VB.h) * 100}%`,
        width: w != null ? `${(w / VB.w) * 100}%` : undefined,
        transform: "translate(-50%, -50%)",
        zIndex: z,
      }}
    >
      {children}
    </div>
  );
}

function DesktopMap() {
  return (
    /*
      Critical: the frame MUST keep exact aspect ratio under both width and
      height caps. If width stays 100% while max-height shrinks height, SVG
      letterboxes but HTML % positions use the full width → cards clip and
      connectors float (the broken H-bar / ∞ state).
    */
    <div
      className="hidden h-full w-full md:grid md:place-items-center"
      style={{ containerType: "size" }}
    >
      <div
        className="relative"
        style={{
          aspectRatio: `${VB.w} / ${VB.h}`,
          width: `min(100cqw, calc(100cqh * ${VB.w} / ${VB.h}))`,
          height: `min(100cqh, calc(100cqw * ${VB.h} / ${VB.w}))`,
        }}
      >
        <ConnectorSvg />

        <div
          className="absolute"
          style={{
            left: `${(HUB.x / VB.w) * 100}%`,
            top: `${(HUB.y / VB.h) * 100}%`,
            transform: "translate(-50%, -92%)",
          }}
        >
          <HubMark />
        </div>

        <AbsoluteAt x={PILL.runs.x} y={PILL.runs.y} z={1} w={PILL_W}>
          <PillLabel icon={<IconLayers />} label="Runs" />
        </AbsoluteAt>
        <AbsoluteAt x={PILL.purpose.x} y={PILL.purpose.y} z={1} w={PILL_W}>
          <PillLabel icon={<IconOrbit />} label="Purpose" />
        </AbsoluteAt>
        <AbsoluteAt x={PILL.explore.x} y={PILL.explore.y} z={1} w={PILL_W}>
          <PillLabel icon={<IconSpark />} label="Explore" />
        </AbsoluteAt>
        <AbsoluteAt x={PILL.guards.x} y={PILL.guards.y} z={1} w={PILL_W}>
          <PillLabel icon={<IconShield />} label="Guards" />
        </AbsoluteAt>

        <AbsoluteAt x={CARD.tl.x} y={CARD.tl.y} z={2} w={CARD_W}>
          <CardSimulations />
        </AbsoluteAt>
        <AbsoluteAt x={CARD.bl.x} y={CARD.bl.y} z={2} w={CARD_W}>
          <CardWorldModels />
        </AbsoluteAt>
        <AbsoluteAt x={CARD.tr.x} y={CARD.tr.y} z={2} w={CARD_W}>
          <CardExplore />
        </AbsoluteAt>
        <AbsoluteAt x={CARD.br.x} y={CARD.br.y} z={2} w={CARD_W}>
          <CardSafety />
        </AbsoluteAt>
      </div>
    </div>
  );
}

function MobileStack() {
  return (
    <div className="mx-auto flex w-full max-w-[300px] flex-col items-center gap-4 md:hidden">
      <HubMark />
      <div className="lab-mobile-stem" aria-hidden="true" />
      <div className="w-[100px]">
        <PillLabel icon={<IconLayers />} label="Runs" />
      </div>
      <div className="w-full">
        <CardSimulations />
      </div>
      <div className="w-[100px]">
        <PillLabel icon={<IconOrbit />} label="Purpose" />
      </div>
      <div className="w-full">
        <CardWorldModels />
      </div>
      <div className="w-[100px]">
        <PillLabel icon={<IconSpark />} label="Explore" />
      </div>
      <div className="w-full">
        <CardExplore />
      </div>
      <div className="w-[100px]">
        <PillLabel icon={<IconShield />} label="Guards" />
      </div>
      <div className="w-full">
        <CardSafety />
      </div>
    </div>
  );
}

export function LabMindMap() {
  return (
    <section
      id="lab-map"
      aria-label="Lab themes"
      className="relative z-[2] mx-auto flex min-h-0 w-full flex-1 flex-col items-center"
    >
      <div className="min-h-0 w-full flex-1">
        <DesktopMap />
        <MobileStack />
      </div>
    </section>
  );
}
