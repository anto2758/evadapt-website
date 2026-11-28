"use client";

import type { CSSProperties, ReactNode } from "react";

import { HUB_VIEWPORT_FRAC } from "@/components/concentric-circles-background";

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

/** Content only — SVG supplies the card chrome. */
function CardSimulations() {
  return (
    <div className="pointer-events-auto flex h-full flex-col p-3 text-left">
      <div className="relative mb-1.5 h-[52px] shrink-0">
        <div className="absolute inset-x-2 top-0.5 h-[40px] rounded-[12px] bg-[#EEF3F8]/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.85)]" />
        <div className="absolute inset-x-3.5 top-2 h-[40px] rounded-[12px] bg-[#F4F7FB]/88 shadow-[0_8px_18px_rgba(70,100,140,0.05)]" />
        <div className="absolute inset-x-5 top-[14px] flex h-[40px] items-end justify-between rounded-[12px] bg-gradient-to-b from-white to-[#F2F6FA] px-2.5 pb-1.5 pt-1 shadow-[0_10px_22px_rgba(70,100,140,0.08)]">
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
    </div>
  );
}

function CardWorldModels() {
  return (
    <div className="pointer-events-auto flex h-full flex-col p-3 text-left">
      <div className="mb-1.5 flex h-[64px] shrink-0 flex-col justify-center gap-1 px-0.5">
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
    </div>
  );
}

function CardExplore() {
  return (
    <div className="pointer-events-auto flex h-full flex-col p-3 text-left">
      <div className="relative mb-1.5 h-[56px] shrink-0 overflow-hidden rounded-[14px] bg-gradient-to-b from-[#F8FBFE] to-[#EEF3F8] px-2.5 pt-1.5">
        <div className="absolute right-2 top-1.5 rounded-full bg-[#1C2430] px-1.5 py-0.5 text-[9px] font-medium text-white">
          Δ +0.4
        </div>
        <p className="text-[10px] text-[#8A97A8]">Holdout sketch</p>
        <p className="text-[16px] font-medium tracking-[-0.04em] text-[#1C2430]">
          0.82
        </p>
        <svg
          className="absolute inset-x-0 bottom-0 h-[22px] w-full"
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
    </div>
  );
}

function CardSafety() {
  return (
    <div className="pointer-events-auto flex h-full flex-col overflow-hidden p-3 pb-0 text-left">
      <div className="mb-1 rounded-2xl bg-white/60 px-2.5 py-1.5 text-[10px] leading-snug text-[#3A4656] shadow-[0_4px_14px_rgba(70,100,140,0.05)]">
        Ready to probe failure modes in
      </div>
      <p className="text-[12px] font-medium tracking-[-0.02em] text-[#1C2430]">
        Safety themes
      </p>
      <p className="mt-0.5 text-[11px] leading-snug text-[#6B7C90]">
        Boundaries and held-out checks as a lab posture.
      </p>
      <div className="relative mx-auto mt-auto h-[48px] w-[110px] shrink-0">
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
    </div>
  );
}

function DesktopMap() {
  // Cards sit above the hub; hub pins to innermost disc center (HUB_VIEWPORT_FRAC).
  const hubFrac = HUB_Y / VB.h;
  // A bit larger than the 42dvh/380px fit; keep hub pin + proportions.
  const mapH = `min(48dvh, calc((100vw - 32px) * ${VB.h} / ${VB.w}), 430px)`;

  return (
    <div className="absolute inset-0 hidden md:block">
      <div
        className="absolute left-1/2 -translate-x-1/2"
        style={
          {
            height: mapH,
            width: `calc(${mapH} * ${VB.w} / ${VB.h})`,
            top: `calc(${HUB_VIEWPORT_FRAC * 100}dvh - ${hubFrac} * ${mapH})`,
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

        <Slot {...CARD.tl} z={2} className="overflow-hidden rounded-[20px]">
          <CardSimulations />
        </Slot>
        <Slot {...CARD.bl} z={2} className="overflow-hidden rounded-[20px]">
          <CardWorldModels />
        </Slot>
        <Slot {...CARD.tr} z={2} className="overflow-hidden rounded-[20px]">
          <CardExplore />
        </Slot>
        <Slot {...CARD.br} z={2} className="overflow-hidden rounded-[20px]">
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
