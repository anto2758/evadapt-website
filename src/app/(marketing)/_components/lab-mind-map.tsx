"use client";

import type { CSSProperties, ReactNode } from "react";

import {
  HUB_DOWN_PX,
  HUB_VIEWPORT_FRAC,
} from "@/components/concentric-circles-background";

/**
 * Anton's exact mind-map SVG (public/lab-mind-map-exact.svg) is the
 * source of truth for paths, hub, pills shells, junctions, and card frames.
 * HTML only fills Evadapt content into the four card rects + pill labels.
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

/** Exact pill rects (empty shells in the SVG — labels overlaid here). */
const PILL = {
  hub: { x: 570, y: 356, w: 149, h: 30 },
  runs: { x: 342, y: 67, w: 101, h: 30 },
  purpose: { x: 342, y: 275, w: 101, h: 30 },
  explore: { x: 835, y: 67, w: 101, h: 30 },
  guards: { x: 835, y: 275, w: 101, h: 30 },
} as const;

function Slot({
  x,
  y,
  w,
  h,
  z = 1,
  className,
  children,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  z?: number;
  className?: string;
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
    <div className="pointer-events-auto flex h-full w-full items-center justify-center gap-1.5 text-[11px] font-medium tracking-[-0.01em] text-[#2a3442]">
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

/** Shared card chrome — SVG supplies the outer frame; HTML fills content. */
function CardShell({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`pointer-events-auto flex h-full flex-col px-3.5 py-3 text-left ${className ?? ""}`}
    >
      {children}
    </div>
  );
}

function CardTitle({ children }: { children: ReactNode }) {
  return (
    <p className="text-[13px] font-semibold tracking-[-0.03em] text-[#1C2430]">
      {children}
    </p>
  );
}

function CardBody({ children }: { children: ReactNode }) {
  return (
    <p className="mt-1 text-[11px] leading-[1.35] text-[#6B7C90]">{children}</p>
  );
}

function CardSimulations() {
  return (
    <CardShell>
      <div className="relative mb-2.5 h-[54px] shrink-0">
        <div className="absolute inset-x-1 top-0 h-[38px] rounded-[11px] bg-[#E8EEF5]/70" />
        <div className="absolute inset-x-2.5 top-1.5 h-[38px] rounded-[11px] bg-[#F2F6FA] shadow-[0_4px_10px_rgba(70,100,140,0.04)]" />
        <div className="absolute inset-x-4 top-3 flex h-[40px] items-center justify-between rounded-[11px] border border-white/90 bg-gradient-to-b from-white to-[#F4F7FB] px-2.5 shadow-[0_8px_18px_rgba(70,100,140,0.08)]">
          <div className="min-w-0">
            <p className="text-[8px] font-semibold uppercase tracking-[0.1em] text-[#8A97A8]">
              Seed
            </p>
            <p className="truncate text-[12px] font-medium tracking-[-0.025em] text-[#1C2430]">
              World A
            </p>
          </div>
          <span className="shrink-0 rounded-full bg-[#1C2430] px-2 py-0.5 text-[8px] font-semibold tracking-[0.04em] text-white">
            sim
          </span>
        </div>
      </div>
      <CardTitle>Simulations</CardTitle>
      <CardBody>Controlled worlds for probing dynamics.</CardBody>
    </CardShell>
  );
}

function CardWorldModels() {
  return (
    <CardShell>
      <div className="mb-3 flex min-h-[72px] shrink-0 flex-col justify-center gap-1.5">
        <div className="self-start rounded-full bg-[#1C2430] px-2.5 py-1 text-[10px] font-medium tracking-[-0.01em] text-white shadow-[0_4px_12px_rgba(28,36,48,0.18)]">
          Latent sketch
        </div>
        <div className="self-end rounded-full border border-[#E4EAF1] bg-white/90 px-2.5 py-1 text-[10px] font-medium tracking-[-0.01em] text-[#3A4656] shadow-[0_3px_10px_rgba(70,100,140,0.06)]">
          Rollout in the loop
        </div>
        <div className="flex items-center gap-1.5 self-start pl-0.5 text-[#8A97A8]">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[#EEF3F8] text-[9px] font-medium text-[#5A6B7E]">
            ⌁
          </span>
          <span className="text-[10px] font-medium tracking-[-0.01em]">
            State → next
          </span>
        </div>
      </div>
      <div className="mt-auto">
        <CardTitle>World models</CardTitle>
        <CardBody>Compact predictors for imagined steps.</CardBody>
      </div>
    </CardShell>
  );
}

function CardExplore() {
  return (
    <CardShell>
      <div className="relative mb-2.5 h-[62px] shrink-0 overflow-hidden rounded-[14px] border border-[#E8EEF5] bg-gradient-to-b from-[#FAFCFF] to-[#EEF3F8] px-3 pt-2">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-[0.08em] text-[#8A97A8]">
              Holdout
            </p>
            <p className="mt-0.5 text-[18px] font-semibold leading-none tracking-[-0.045em] text-[#1C2430]">
              0.82
            </p>
          </div>
          <span className="rounded-full bg-[#1C2430] px-1.5 py-0.5 text-[9px] font-semibold tracking-[-0.01em] text-white">
            Δ +0.4
          </span>
        </div>
        <svg
          className="absolute inset-x-0 bottom-0 h-[24px] w-full"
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
      <CardTitle>Exploration</CardTitle>
      <CardBody>Sample metrics for a run sketch.</CardBody>
    </CardShell>
  );
}

function CardSafety() {
  return (
    <CardShell className="overflow-hidden pb-0">
      <div className="mb-2.5 self-start rounded-full border border-[#E8EEF5] bg-[#F7FAFC] px-2.5 py-1 text-[10px] font-medium leading-snug tracking-[-0.01em] text-[#3A4656]">
        Ready to probe failure modes
      </div>
      <CardTitle>Safety themes</CardTitle>
      <CardBody>Boundaries and held-out checks as lab posture.</CardBody>
      <div className="relative mx-auto mt-auto h-[52px] w-[118px] shrink-0">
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
    </CardShell>
  );
}

function DesktopMap() {
  // Black hub (SVG y=HUB_Y) locks to the same CSS Y as DISC_CY (page.tsx).
  const hubFrac = HUB_Y / VB.h;
  // Geometry ~1.18× of original 48dvh/430px fit; text stays absolute px.
  const MAP_SCALE = 1.18;
  const mapH = `min(${48 * MAP_SCALE}dvh, calc((100vw - 32px) * ${VB.h} / ${VB.w} * ${MAP_SCALE}), ${430 * MAP_SCALE}px)`;

  return (
    <div className="absolute inset-0 hidden md:block">
      <div
        className="absolute left-1/2 -translate-x-1/2"
        style={
          {
            height: mapH,
            width: `calc(${mapH} * ${VB.w} / ${VB.h})`,
            top: `calc(${HUB_VIEWPORT_FRAC * 100}dvh + ${HUB_DOWN_PX}px - ${hubFrac} * ${mapH})`,
          } as CSSProperties
        }
      >
        {/* Exact Anton SVG — paths/hub/frames; all four cards use filter9–12 shadows. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/lab-mind-map-exact.svg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full select-none"
          draggable={false}
        />

        <Slot {...PILL.hub} z={1}>
          <div className="pointer-events-auto flex h-full w-full items-center justify-center text-[11px] font-medium tracking-[-0.015em] text-[#2a3442]">
            Lab core
          </div>
        </Slot>
        <Slot {...PILL.runs} z={1}>
          <PillLabel icon={<IconLayers />} label="Runs" />
        </Slot>
        <Slot {...PILL.purpose} z={1}>
          <PillLabel icon={<IconOrbit />} label="Purpose" />
        </Slot>
        <Slot {...PILL.explore} z={1}>
          <PillLabel icon={<IconSpark />} label="Explore" />
        </Slot>
        <Slot {...PILL.guards} z={1}>
          <PillLabel icon={<IconShield />} label="Guards" />
        </Slot>

        {/* rounded-[24px] ≈ 20×MAP_SCALE clip to match scaled SVG card rx */}
        <Slot {...CARD.tl} z={2} className="overflow-hidden rounded-[24px]">
          <CardSimulations />
        </Slot>
        <Slot {...CARD.bl} z={2} className="overflow-hidden rounded-[24px]">
          <CardWorldModels />
        </Slot>
        <Slot {...CARD.tr} z={2} className="overflow-hidden rounded-[24px]">
          <CardExplore />
        </Slot>
        <Slot {...CARD.br} z={2} className="overflow-hidden rounded-[24px]">
          <CardSafety />
        </Slot>
      </div>
    </div>
  );
}

function MobileCard({ children }: { children: ReactNode }) {
  return <div className="lab-glass-card w-full">{children}</div>;
}

function MobileStack() {
  return (
    <div className="mx-auto flex w-full max-w-[320px] flex-col items-center gap-4 md:hidden">
      <HubMark />
      <div className="lab-mobile-stem" aria-hidden="true" />
      <div className="w-[100px]">
        <div className="lab-pill inline-flex w-full items-center justify-center gap-1.5">
          <span className="lab-pill-icon" aria-hidden="true">
            <IconLayers />
          </span>
          <span>Runs</span>
        </div>
      </div>
      <MobileCard>
        <CardSimulations />
      </MobileCard>
      <div className="w-[100px]">
        <div className="lab-pill inline-flex w-full items-center justify-center gap-1.5">
          <span className="lab-pill-icon" aria-hidden="true">
            <IconOrbit />
          </span>
          <span>Purpose</span>
        </div>
      </div>
      <MobileCard>
        <CardWorldModels />
      </MobileCard>
      <div className="w-[100px]">
        <div className="lab-pill inline-flex w-full items-center justify-center gap-1.5">
          <span className="lab-pill-icon" aria-hidden="true">
            <IconSpark />
          </span>
          <span>Explore</span>
        </div>
      </div>
      <MobileCard>
        <CardExplore />
      </MobileCard>
      <div className="w-[100px]">
        <div className="lab-pill inline-flex w-full items-center justify-center gap-1.5">
          <span className="lab-pill-icon" aria-hidden="true">
            <IconShield />
          </span>
          <span>Guards</span>
        </div>
      </div>
      <MobileCard>
        <CardSafety />
      </MobileCard>
    </div>
  );
}

export function LabMindMap() {
  return (
    <section
      id="lab-map"
      aria-label="Lab themes"
      className="absolute inset-0 z-[2]"
    >
      <DesktopMap />
      <div className="absolute inset-x-0 top-[120px] bottom-4 overflow-y-auto md:hidden">
        <MobileStack />
      </div>
    </section>
  );
}
