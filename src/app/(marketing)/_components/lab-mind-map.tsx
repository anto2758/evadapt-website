"use client";

import type { ReactNode } from "react";

/**
 * Orthogonal Manhattan path with smooth 90° fillet corners (circular arcs).
 * `points` are the polyline vertices before rounding.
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

    // Screen coords (y down): positive cross ⇒ clockwise sweep.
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
const FILLET = 20;

/** Composition canvas — hub at bottom, four cards branching up/out. */
const VB = { w: 1120, h: 700 };

const HUB = { x: 560, y: 655 };
const J0 = { x: 560, y: 430 };
const JL = { x: 400, y: 430 };
const JR = { x: 720, y: 430 };

const PILL = {
  purpose: { x: 268, y: 430 },
  runs: { x: 188, y: 268 },
  explore: { x: 932, y: 268 },
  guards: { x: 852, y: 430 },
};

/** Card centers. */
const CARD = {
  tl: { x: 188, y: 125 },
  bl: { x: 148, y: 430 },
  tr: { x: 932, y: 125 },
  br: { x: 972, y: 430 },
};

/** Half-size for edge anchors (~236×188 cards). */
const CARD_HW = 118;
const CARD_HH = 94;

const PATHS = {
  stem: filletPath(
    [
      [HUB.x, HUB.y - 42],
      [J0.x, J0.y],
    ],
    FILLET
  ),
  leftSpine: filletPath(
    [
      [J0.x, J0.y],
      [JL.x, JL.y],
    ],
    FILLET
  ),
  rightSpine: filletPath(
    [
      [J0.x, J0.y],
      [JR.x, JR.y],
    ],
    FILLET
  ),
  // JL → up → left into Runs column (avoids the Purpose horizontal).
  jlToRuns: filletPath(
    [
      [JL.x, JL.y],
      [JL.x, PILL.runs.y],
      [PILL.runs.x, PILL.runs.y],
    ],
    FILLET
  ),
  runsToTl: filletPath(
    [
      [PILL.runs.x, PILL.runs.y - 16],
      [CARD.tl.x, CARD.tl.y + CARD_HH],
    ],
    FILLET
  ),
  toPurpose: filletPath(
    [
      [JL.x, JL.y],
      [PILL.purpose.x + 52, PILL.purpose.y],
    ],
    FILLET
  ),
  purposeToBl: filletPath(
    [
      [PILL.purpose.x - 52, PILL.purpose.y],
      [CARD.bl.x + CARD_HW, CARD.bl.y],
    ],
    FILLET
  ),
  jrToExplore: filletPath(
    [
      [JR.x, JR.y],
      [JR.x, PILL.explore.y],
      [PILL.explore.x, PILL.explore.y],
    ],
    FILLET
  ),
  exploreToTr: filletPath(
    [
      [PILL.explore.x, PILL.explore.y - 16],
      [CARD.tr.x, CARD.tr.y + CARD_HH],
    ],
    FILLET
  ),
  toGuards: filletPath(
    [
      [JR.x, JR.y],
      [PILL.guards.x - 52, PILL.guards.y],
    ],
    FILLET
  ),
  guardsToBr: filletPath(
    [
      [PILL.guards.x + 52, PILL.guards.y],
      [CARD.br.x - CARD_HW, CARD.br.y],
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
        <path d={PATHS.jlToRuns} />
        <path d={PATHS.runsToTl} />
        <path d={PATHS.toPurpose} />
        <path d={PATHS.purposeToBl} />
        <path d={PATHS.jrToExplore} />
        <path d={PATHS.exploreToTr} />
        <path d={PATHS.toGuards} />
        <path d={PATHS.guardsToBr} />
      </g>

      <Junction x={J0.x} y={J0.y} dir="up" />
      <Junction x={JL.x} y={JL.y} dir="left" />
      <Junction x={JR.x} y={JR.y} dir="right" />

      <Anchor x={PILL.purpose.x - 52} y={PILL.purpose.y} />
      <Anchor x={PILL.purpose.x + 52} y={PILL.purpose.y} />
      <Anchor x={PILL.runs.x} y={PILL.runs.y + 16} />
      <Anchor x={PILL.runs.x} y={PILL.runs.y - 16} />
      <Anchor x={PILL.explore.x} y={PILL.explore.y + 16} />
      <Anchor x={PILL.explore.x} y={PILL.explore.y - 16} />
      <Anchor x={PILL.guards.x - 52} y={PILL.guards.y} />
      <Anchor x={PILL.guards.x + 52} y={PILL.guards.y} />

      <Anchor x={CARD.tl.x} y={CARD.tl.y + CARD_HH} />
      <Anchor x={CARD.bl.x + CARD_HW} y={CARD.bl.y} />
      <Anchor x={CARD.tr.x} y={CARD.tr.y + CARD_HH} />
      <Anchor x={CARD.br.x - CARD_HW} y={CARD.br.y} />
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
  className,
  icon,
  label,
}: {
  className?: string;
  icon: ReactNode;
  label: string;
}) {
  return (
    <div
      className={`lab-pill pointer-events-auto inline-flex items-center gap-1.5 ${className ?? ""}`}
    >
      <span className="lab-pill-icon" aria-hidden="true">
        {icon}
      </span>
      <span>{label}</span>
    </div>
  );
}

function HubMark() {
  return (
    <div className="flex flex-col items-center gap-3">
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
    <GlassCard className="w-[236px] p-4">
      <div className="relative mb-3 h-[88px]">
        <div className="absolute inset-x-3 top-1 h-[68px] rounded-[18px] bg-[#EEF3F8]/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]" />
        <div className="absolute inset-x-5 top-4 h-[68px] rounded-[18px] bg-[#F4F7FB]/88 shadow-[0_8px_18px_rgba(70,100,140,0.05)]" />
        <div className="absolute inset-x-7 top-7 flex h-[68px] items-end justify-between rounded-[18px] bg-gradient-to-b from-white to-[#F2F6FA] px-3.5 pb-3 pt-2.5 shadow-[0_10px_22px_rgba(70,100,140,0.08)]">
          <div>
            <p className="text-[10px] font-medium uppercase tracking-[0.08em] text-[#8A97A8]">
              Seed
            </p>
            <p className="mt-0.5 text-[13px] font-medium tracking-[-0.02em] text-[#1C2430]">
              World A
            </p>
          </div>
          <div className="rounded-full bg-[#1C2430] px-2.5 py-1 text-[10px] font-medium text-white">
            sim
          </div>
        </div>
      </div>
      <p className="text-[13px] font-medium tracking-[-0.02em] text-[#1C2430]">
        Simulations
      </p>
      <p className="mt-1 text-[12px] leading-snug text-[#6B7C90]">
        Controlled worlds for probing dynamics — placeholder theme.
      </p>
    </GlassCard>
  );
}

function CardWorldModels() {
  return (
    <GlassCard className="w-[236px] p-4">
      <div className="mb-3 flex h-[88px] flex-col justify-center gap-2 px-1">
        <div className="self-start rounded-2xl bg-[#1C2430] px-3 py-1.5 text-[11px] font-medium text-white">
          Latent sketch
        </div>
        <div className="self-end rounded-2xl border border-white/80 bg-white/75 px-3 py-1.5 text-[11px] text-[#3A4656] shadow-[0_4px_12px_rgba(70,100,140,0.06)]">
          Rollout in the loop
        </div>
        <div className="flex items-center gap-2 self-start text-[#8A97A8]">
          <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#E8EEF5] text-[11px]">
            ⌁
          </span>
          <span className="text-[11px]">State → next</span>
        </div>
      </div>
      <p className="text-[13px] font-medium tracking-[-0.02em] text-[#1C2430]">
        World models
      </p>
      <p className="mt-1 text-[12px] leading-snug text-[#6B7C90]">
        Compact predictors for imagined steps — lab direction, not a claim.
      </p>
    </GlassCard>
  );
}

function CardExplore() {
  return (
    <GlassCard className="w-[236px] p-4">
      <div className="relative mb-3 h-[88px] overflow-hidden rounded-[18px] bg-gradient-to-b from-[#F8FBFE] to-[#EEF3F8] px-3 pt-3">
        <div className="absolute right-3 top-3 rounded-full bg-[#1C2430] px-2 py-0.5 text-[10px] font-medium text-white">
          Δ +0.4
        </div>
        <p className="text-[11px] text-[#8A97A8]">Holdout sketch</p>
        <p className="mt-0.5 text-[22px] font-medium tracking-[-0.04em] text-[#1C2430]">
          0.82
        </p>
        <svg
          className="absolute inset-x-0 bottom-0 h-[40px] w-full"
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
          <circle
            cx="162"
            cy="18"
            r="6"
            stroke="#1C2430"
            strokeOpacity="0.18"
            strokeWidth="1"
          />
        </svg>
      </div>
      <p className="text-[13px] font-medium tracking-[-0.02em] text-[#1C2430]">
        Exploration
      </p>
      <p className="mt-1 text-[12px] leading-snug text-[#6B7C90]">
        Sample metrics for a run sketch — illustrative only.
      </p>
    </GlassCard>
  );
}

function CardSafety() {
  return (
    <GlassCard className="w-[236px] overflow-hidden p-4 pb-0">
      <div className="mb-2 rounded-2xl bg-white/60 px-3 py-2 text-[11px] leading-snug text-[#3A4656] shadow-[0_4px_14px_rgba(70,100,140,0.05)]">
        Ready to probe failure modes in
      </div>
      <p className="text-[13px] font-medium tracking-[-0.02em] text-[#1C2430]">
        Safety themes
      </p>
      <p className="mt-1 text-[12px] leading-snug text-[#6B7C90]">
        Boundaries and held-out checks as a lab posture.
      </p>
      <div className="relative mx-auto mt-1 h-[64px] w-[140px]">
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

function AbsoluteAt({
  x,
  y,
  z = 1,
  children,
}: {
  x: number;
  y: number;
  z?: number;
  children: ReactNode;
}) {
  return (
    <div
      className="absolute"
      style={{
        left: `${(x / VB.w) * 100}%`,
        top: `${(y / VB.h) * 100}%`,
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
    <div
      className="relative mx-auto hidden w-full max-w-[1120px] md:block"
      style={{ aspectRatio: `${VB.w} / ${VB.h}` }}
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

      <AbsoluteAt x={PILL.purpose.x} y={PILL.purpose.y} z={1}>
        <PillLabel icon={<IconOrbit />} label="Purpose" />
      </AbsoluteAt>
      <AbsoluteAt x={PILL.runs.x} y={PILL.runs.y} z={1}>
        <PillLabel icon={<IconLayers />} label="Runs" />
      </AbsoluteAt>
      <AbsoluteAt x={PILL.explore.x} y={PILL.explore.y} z={1}>
        <PillLabel icon={<IconSpark />} label="Explore" />
      </AbsoluteAt>
      <AbsoluteAt x={PILL.guards.x} y={PILL.guards.y} z={1}>
        <PillLabel icon={<IconShield />} label="Guards" />
      </AbsoluteAt>

      <AbsoluteAt x={CARD.tl.x} y={CARD.tl.y} z={2}>
        <CardSimulations />
      </AbsoluteAt>
      <AbsoluteAt x={CARD.bl.x} y={CARD.bl.y} z={2}>
        <CardWorldModels />
      </AbsoluteAt>
      <AbsoluteAt x={CARD.tr.x} y={CARD.tr.y} z={2}>
        <CardExplore />
      </AbsoluteAt>
      <AbsoluteAt x={CARD.br.x} y={CARD.br.y} z={2}>
        <CardSafety />
      </AbsoluteAt>
    </div>
  );
}

function MobileStack() {
  return (
    <div className="mx-auto flex w-full max-w-[320px] flex-col items-center gap-5 md:hidden">
      <HubMark />
      <div className="lab-mobile-stem" aria-hidden="true" />
      <PillLabel icon={<IconLayers />} label="Runs" />
      <CardSimulations />
      <PillLabel icon={<IconOrbit />} label="Purpose" />
      <CardWorldModels />
      <PillLabel icon={<IconSpark />} label="Explore" />
      <CardExplore />
      <PillLabel icon={<IconShield />} label="Guards" />
      <CardSafety />
    </div>
  );
}

export function LabMindMap() {
  return (
    <section
      id="lab-map"
      aria-label="Lab themes"
      className="relative z-[2] mx-auto flex w-full max-w-[1200px] flex-col items-center px-4 pb-28 pt-6 sm:px-8 sm:pb-36 sm:pt-10"
    >
      <p className="pointer-events-auto mb-8 max-w-[38ch] text-center text-[13px] leading-relaxed text-[#5C6B7E] sm:mb-10 sm:text-[14px]">
        Themes we explore in the lab — sketches, not product promises.
      </p>
      <DesktopMap />
      <MobileStack />
    </section>
  );
}
