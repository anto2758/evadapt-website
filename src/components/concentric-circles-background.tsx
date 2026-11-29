"use client";

import { motion, useReducedMotion, useTransform, type MotionValue } from "framer-motion";

import {
  ringLiftAt,
  SETTLE_AT,
} from "@/app/(marketing)/_components/lab-timing";

export const DISC_CX = 756;
/**
 * Disc center in SVG space. Page positions the layer so this lands at
 * HUB_VIEWPORT_FRAC of the first viewport (shared with the mind-map hub).
 */
export const DISC_CY = 1100;
const CX = DISC_CX;
const CY = DISC_CY;
export const VIEW_W = 1512;
/**
 * First-viewport cover height from pre-blow-up scale (b06c5e5 / 9a616d9).
 * Display scale = dvh / COVER — not full-bleed 100vw (that read ~8× too large).
 */
export const CIRCLES_COVER_H = 1120;
/** Mid-lower first viewport — hub on innermost disc center. */
export const HUB_VIEWPORT_FRAC = 0.72;
/**
 * Extra downward shift for disc center + mind-map hub (same value in both
 * page.tsx and lab-mind-map so the black hub stays locked on DISC_CY).
 */
export const HUB_DOWN_PX = 150;
/** Circles display size vs CIRCLES_COVER_H baseline (~80% of prior). */
export const CIRCLES_DISPLAY_SCALE = 0.8;
const MAX_RING_R = 720;
const FAR_SHADOW_PAD = Math.ceil(48 * 3.2 + 3 + 16);
export const VIEW_H = CY + MAX_RING_R + FAR_SHADOW_PAD;

type Ring = {
  r: number;
  /** Cool body fill — outer near-white, stepping blue inward. */
  body: string;
  farBlur: number;
  farOp: number;
  nearBlur: number;
  nearOp: number;
  rimPeak: number;
  rimWidth: number;
  shadePeak: number;
};

/**
 * Mid/lower page field — near-white cool wash.
 * Crown wash lifts gently brighter toward the top (see field-wash).
 */
export const FIELD_COLOR = "#FAFCFE";

/**
 * Soft neumorphic rings: inverted cool palette (outer closest to white,
 * stepping blue-ish inward) + outer drop shadows / upper rim highlights.
 * Outermost fill blends radially into FIELD_COLOR so the perimeter dissolves
 * (not a hard thin cut). Underbelly still uses the page.tsx overlay.
 */
/**
 * Feather width (SVG units) for the soft radial dissolve at the outer rim.
 * Kept inside the outermost band only (outside the r=560 ring + margin) so
 * inner neumorphic ridges stay crisp and only the perimeter dissolves.
 */
const OUTER_EDGE_FEATHER = 140;

const RINGS: Ring[] = [
  {
    r: 720,
    body: "#F2F4FA",
    farBlur: 56,
    farOp: 0.012,
    nearBlur: 12,
    nearOp: 0.014,
    rimPeak: 0.4,
    rimWidth: 1.4,
    shadePeak: 0.035,
  },
  {
    r: 560,
    body: "#EAF0F6",
    farBlur: 34,
    farOp: 0.034,
    nearBlur: 8,
    nearOp: 0.036,
    rimPeak: 0.86,
    rimWidth: 1.9,
    shadePeak: 0.065,
  },
  {
    r: 405,
    body: "#E2E8F0",
    farBlur: 26,
    farOp: 0.036,
    nearBlur: 7,
    nearOp: 0.038,
    rimPeak: 0.88,
    rimWidth: 1.65,
    shadePeak: 0.07,
  },
  {
    r: 250,
    body: "#D8E0EA",
    farBlur: 18,
    farOp: 0.036,
    nearBlur: 5.5,
    nearOp: 0.038,
    rimPeak: 0.76,
    rimWidth: 1.35,
    shadePeak: 0.06,
  },
];

/** Outer → inner radii. */
export const RING_RADII = RINGS.map((ring) => ring.r);

const DUST: Array<{ x: number; y: number; r: number; o: number }> = [
  { x: 155, y: 72, r: 1.25, o: 0.11 },
  { x: 285, y: 125, r: 0.75, o: 0.075 },
  { x: 425, y: 58, r: 1.55, o: 0.1 },
  { x: 555, y: 148, r: 0.65, o: 0.065 },
  { x: 695, y: 44, r: 1.15, o: 0.12 },
  { x: 835, y: 112, r: 0.85, o: 0.075 },
  { x: 975, y: 66, r: 1.35, o: 0.11 },
  { x: 1115, y: 138, r: 0.7, o: 0.065 },
  { x: 1255, y: 84, r: 1.05, o: 0.09 },
  { x: 1380, y: 155, r: 0.7, o: 0.06 },
  { x: 215, y: 205, r: 0.95, o: 0.055 },
  { x: 495, y: 228, r: 0.55, o: 0.05 },
  { x: 915, y: 195, r: 0.9, o: 0.06 },
  { x: 1175, y: 235, r: 0.7, o: 0.045 },
  { x: 355, y: 285, r: 0.5, o: 0.04 },
  { x: 1045, y: 295, r: 0.7, o: 0.045 },
  { x: 635, y: 265, r: 0.45, o: 0.035 },
  { x: 1315, y: 250, r: 0.55, o: 0.04 },
  { x: 775, y: 185, r: 0.55, o: 0.045 },
  { x: 145, y: 255, r: 0.6, o: 0.035 },
  { x: 1450, y: 220, r: 0.5, o: 0.03 },
  { x: 60, y: 160, r: 0.8, o: 0.04 },
];

function polar(r: number, deg: number): [number, number] {
  const a = (deg * Math.PI) / 180;
  return [CX + r * Math.cos(a), CY + r * Math.sin(a)];
}

function arcPath(r: number, startDeg: number, endDeg: number): string {
  const [x1, y1] = polar(r, startDeg);
  const [x2, y2] = polar(r, endDeg);
  const delta = ((endDeg - startDeg) % 360 + 360) % 360;
  const large = delta > 180 ? 1 : 0;
  const sweep = endDeg > startDeg ? 1 : 0;
  return `M ${x1} ${y1} A ${r} ${r} 0 ${large} ${sweep} ${x2} ${y2}`;
}

function shadowOnlyFilter(
  id: string,
  r: number,
  blur: number,
  opacity: number,
  dy: number,
) {
  const pad = blur * 3.2 + Math.abs(dy) + 16;
  return (
    <filter
      id={id}
      x={CX - r - pad}
      y={CY - r - pad}
      width={r * 2 + pad * 2}
      height={r * 2 + pad * 2}
      filterUnits="userSpaceOnUse"
      colorInterpolationFilters="sRGB"
    >
      <feFlood floodOpacity="0" result="bg" />
      <feColorMatrix
        in="SourceAlpha"
        type="matrix"
        values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 127 0"
        result="hard"
      />
      <feOffset dy={dy} in="hard" />
      <feGaussianBlur stdDeviation={blur} result="blurred" />
      {/* Cool blue ambient — soft neumorphic ridge under each ring. */}
      <feColorMatrix
        type="matrix"
        values={`0 0 0 0 0.10  0 0 0 0 0.28  0 0 0 0 0.52  0 0 0 ${opacity} 0`}
        result="shadow"
      />
      <feMerge>
        <feMergeNode in="bg" />
        <feMergeNode in="shadow" />
      </feMerge>
    </filter>
  );
}

/** Horizontal opacity envelope: peak at center, dies at the sides. */
function centerFadeStops(
  id: string,
  color: string,
  peak: number,
  spread = 0.98,
) {
  return (
    <linearGradient
      id={id}
      gradientUnits="userSpaceOnUse"
      x1={CX - spread * MAX_RING_R}
      y1={0}
      x2={CX + spread * MAX_RING_R}
      y2={0}
    >
      <stop offset="0" stopColor={color} stopOpacity="0" />
      <stop offset="0.1" stopColor={color} stopOpacity={peak * 0.05} />
      <stop offset="0.22" stopColor={color} stopOpacity={peak * 0.22} />
      <stop offset="0.35" stopColor={color} stopOpacity={peak * 0.55} />
      <stop offset="0.45" stopColor={color} stopOpacity={peak * 0.88} />
      <stop offset="0.5" stopColor={color} stopOpacity={peak} />
      <stop offset="0.55" stopColor={color} stopOpacity={peak * 0.88} />
      <stop offset="0.65" stopColor={color} stopOpacity={peak * 0.55} />
      <stop offset="0.78" stopColor={color} stopOpacity={peak * 0.22} />
      <stop offset="0.9" stopColor={color} stopOpacity={peak * 0.05} />
      <stop offset="1" stopColor={color} stopOpacity="0" />
    </linearGradient>
  );
}

/**
 * Load/refresh only — outer → inner stagger. Nested under scroll `y` so
 * entrance translate never fights ringLift / exit MotionValues.
 */
const RING_ENTRANCE = {
  hidden: { opacity: 0, y: 36 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: {
      delay: 0.06 + i * 0.13,
      duration: 0.72,
      ease: [0.22, 1, 0.36, 1] as const,
    },
  }),
};

function Disc({
  ring,
  index,
  y,
  reduceMotion,
}: {
  ring: Ring;
  index: number;
  y?: MotionValue<number>;
  reduceMotion: boolean | null;
}) {
  const farId = `sh-far-${index}`;
  const nearId = `sh-near-${index}`;
  const rimGradId = `rim-g-${index}`;
  const shadeGradId = `shade-g-${index}`;
  const rimBlurId = `rim-b-${index}`;
  const shadeBlurId = `shade-b-${index}`;
  const bodyFadeId = `body-fade-${index}`;
  const rimStart = -174;
  const rimEnd = -6;
  /** Outermost disc: body → FIELD_COLOR so the rim matches the page field. */
  const dissolveOuter = index === 0;
  const solidEnd = Math.max(0, (ring.r - OUTER_EDGE_FEATHER) / ring.r);
  const mid = Math.max(solidEnd, (ring.r - OUTER_EDGE_FEATHER * 0.55) / ring.r);
  const late = Math.max(mid, (ring.r - OUTER_EDGE_FEATHER * 0.22) / ring.r);

  const body = (
    <>
      <defs>
        {shadowOnlyFilter(farId, ring.r, ring.farBlur, ring.farOp, 2.5)}
        {shadowOnlyFilter(nearId, ring.r, ring.nearBlur, ring.nearOp, 0.6)}

        {dissolveOuter ? (
          <radialGradient
            id={bodyFadeId}
            gradientUnits="userSpaceOnUse"
            cx={CX}
            cy={CY}
            r={ring.r}
          >
            <stop offset="0" stopColor={ring.body} />
            <stop offset={solidEnd} stopColor={ring.body} />
            <stop offset={mid} stopColor="#F2F6FA" />
            <stop offset={late} stopColor="#F7FAFC" />
            <stop offset="1" stopColor={FIELD_COLOR} />
          </radialGradient>
        ) : null}

        {centerFadeStops(rimGradId, "#FFFFFF", ring.rimPeak, ring.r / MAX_RING_R)}
        {centerFadeStops(shadeGradId, "#3d5f82", ring.shadePeak, ring.r / MAX_RING_R)}

        <filter
          id={rimBlurId}
          x={CX - ring.r - 48}
          y={CY - ring.r - 48}
          width={ring.r * 2 + 96}
          height={ring.r + 80}
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur stdDeviation="2.0" />
        </filter>
        <filter
          id={shadeBlurId}
          x={CX - ring.r - 64}
          y={CY - ring.r - 64}
          width={ring.r * 2 + 128}
          height={ring.r + 100}
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur stdDeviation="10" />
        </filter>

        {dissolveOuter ? (
          <>
            <radialGradient
              id="outer-edge-halo"
              gradientUnits="userSpaceOnUse"
              cx={CX}
              cy={CY}
              r={MAX_RING_R + 56}
            >
              <stop
                offset={MAX_RING_R / (MAX_RING_R + 56)}
                stopColor={FIELD_COLOR}
                stopOpacity="0"
              />
              <stop
                offset={(MAX_RING_R + 18) / (MAX_RING_R + 56)}
                stopColor={FIELD_COLOR}
                stopOpacity="0.55"
              />
              <stop offset="1" stopColor={FIELD_COLOR} stopOpacity="0.92" />
            </radialGradient>
            <filter
              id="outer-halo-soft"
              x={CX - MAX_RING_R - 100}
              y={CY - MAX_RING_R - 100}
              width={MAX_RING_R * 2 + 200}
              height={MAX_RING_R * 2 + 200}
              filterUnits="userSpaceOnUse"
              colorInterpolationFilters="sRGB"
            >
              <feGaussianBlur stdDeviation="18" />
            </filter>
          </>
        ) : null}
      </defs>

      {/* Soft layered drop shadows — skip hard alpha on outermost (reads as a thin cut). */}
      {dissolveOuter ? null : (
        <>
          <circle cx={CX} cy={CY} r={ring.r} fill="#000" filter={`url(#${farId})`} />
          <circle cx={CX} cy={CY} r={ring.r} fill="#000" filter={`url(#${nearId})`} />
        </>
      )}
      <circle
        cx={CX}
        cy={CY}
        r={ring.r}
        fill={dissolveOuter ? `url(#${bodyFadeId})` : ring.body}
      />

      {/* Soft cool shade + rim bloom — outermost is body-fade only (no hairline). */}
      {dissolveOuter ? null : (
        <>
          <path
            d={arcPath(ring.r - 16, rimStart, rimEnd)}
            fill="none"
            stroke={`url(#${shadeGradId})`}
            strokeWidth={32}
            strokeLinecap="butt"
            filter={`url(#${shadeBlurId})`}
          />
          <path
            d={arcPath(ring.r - 0.4, rimStart, rimEnd)}
            fill="none"
            stroke={`url(#${rimGradId})`}
            strokeWidth={ring.rimWidth * 3.0}
            strokeLinecap="butt"
            opacity={0.42}
            filter={`url(#${rimBlurId})`}
          />
          <path
            d={arcPath(ring.r - 0.25, rimStart, rimEnd)}
            fill="none"
            stroke={`url(#${rimGradId})`}
            strokeWidth={ring.rimWidth}
            strokeLinecap="butt"
          />
        </>
      )}

      {dissolveOuter ? (
        <circle
          cx={CX}
          cy={CY}
          r={MAX_RING_R + 56}
          fill="url(#outer-edge-halo)"
          filter="url(#outer-halo-soft)"
        />
      ) : null}
    </>
  );

  if (reduceMotion) return <g>{body}</g>;

  const entrance = (
    <motion.g
      custom={index}
      variants={RING_ENTRANCE}
      initial="hidden"
      animate="show"
    >
      {body}
    </motion.g>
  );

  if (!y) return entrance;
  return <motion.g style={{ y }}>{entrance}</motion.g>;
}

/**
 * Outer → inner staggered lift (px). All rings move, including innermost —
 * mind-map applies the same innermost y so hub stays locked.
 *
 * Continuous: eases to peak by SETTLE_AT and holds. Starts stay strictly
 * before SETTLE_AT (see ringLiftStart) — older 0.01+index*0.02 starts put
 * rings 2–3 after SETTLE_AT and snapped cards + centre discs.
 */
function useRingLift(
  scrollYProgress: MotionValue<number>,
  index: number,
  reduceMotion: boolean | null
) {
  return useTransform(scrollYProgress, (p) =>
    reduceMotion ? 0 : ringLiftAt(p, index)
  );
}

/**
 * Full-viewport exit in SVG units (−100vh ≈ −COVER/SCALE).
 * Per-ring SVG trails are OFF — outer rings leave with the HTML unstickY
 * wrapper at normal scroll speed (same as cards/title). Innermost uses a
 * separate centre-slow Y on its wrapper toward mid-screen.
 */
const EXIT_FULL_SVG = CIRCLES_COVER_H / CIRCLES_DISPLAY_SCALE;
/** No per-ring SVG exit — wrappers own post-gate motion. */
export const EXIT_FACTOR = [0, 0, 0, 0] as const;
/** Unused while EXIT_FACTOR is 0; kept for overlay helper compatibility. */
export const EXIT_DELAY = [0, 0, 0, 1] as const;
/** Second-smallest ring (index 2) — overlay helper still keys off this. */
export const SECOND_SMALLEST_RING_INDEX = 2;

/** Smoothstep for ring/overlay exit after each ring's delay. */
function easeTrail(t: number) {
  return t * t * (3 - 2 * t);
}

/**
 * 0→1 trail progress for a ring after its EXIT_DELAY, from sprung unstick.
 * Used by SVG ring exit and the HTML gradient overlay (same motion).
 */
export function useRingTrailProgress(
  unstickProgress: MotionValue<number> | undefined,
  index: number,
  reduceMotion: boolean | null
) {
  return useTransform(() => {
    if (reduceMotion || !unstickProgress) return 0;
    const u = unstickProgress.get();
    const delay = EXIT_DELAY[index] ?? 1;
    if (delay >= 1 || u <= delay) return 0;
    return easeTrail(Math.min(1, (u - delay) / (1 - delay)));
  });
}

/**
 * CSS `vh` y for the underbelly gradient — locked to second-smallest ring.
 */
export function useSecondSmallestOverlayY(
  unstickProgress: MotionValue<number> | undefined,
  reduceMotion: boolean | null
) {
  const trail = useRingTrailProgress(
    unstickProgress,
    SECOND_SMALLEST_RING_INDEX,
    reduceMotion
  );
  const factor = EXIT_FACTOR[SECOND_SMALLEST_RING_INDEX] ?? 0;
  return useTransform(trail, (t) => `${-100 * factor * t}vh`);
}

function useRingExit(
  unstickProgress: MotionValue<number> | undefined,
  index: number,
  liftY: MotionValue<number>,
  reduceMotion: boolean | null
) {
  const trail = useRingTrailProgress(unstickProgress, index, reduceMotion);
  const factor = EXIT_FACTOR[index] ?? 0;
  return useTransform(() => {
    const lift = liftY.get();
    if (reduceMotion || !unstickProgress || factor === 0) return lift;
    return lift - EXIT_FULL_SVG * factor * trail.get();
  });
}

/** Innermost ring lift — mind-map uses this so hub stays on DISC_CY. */
export function useInnermostRingLift(
  scrollYProgress: MotionValue<number>,
  reduceMotion: boolean | null
) {
  return useRingLift(scrollYProgress, 3, reduceMotion);
}

/**
 * Soft discs + field. `layer` splits rings by exit behaviour:
 * - `field`: wash + dust + grain only (pinned under everything)
 * - `outer`: ring 0 only — leaves with chrome unstick
 * - `mid`: rings 1–2 (both) — outer↔centre lerp (HTML wrappers)
 * - `mid-1` / `mid-2`: single mid ring (frac 1/3 / 2/3 wrappers)
 * - `inner`: ring 3 — centre-slow + fade
 * - `all`: everything (tests / reduced-motion fallback)
 */
export function ConcentricCirclesBackground({
  scrollYProgress,
  unstickProgress,
  layer = "all",
}: {
  scrollYProgress: MotionValue<number>;
  /** 0→1 eased unstick; kept for overlay helper compatibility. */
  unstickProgress?: MotionValue<number>;
  layer?: "all" | "field" | "outer" | "mid" | "mid-1" | "mid-2" | "inner";
}) {
  const reduceMotion = useReducedMotion();
  // Fixed 4 rings — hooks called unconditionally in order.
  const lift0 = useRingLift(scrollYProgress, 0, reduceMotion);
  const lift1 = useRingLift(scrollYProgress, 1, reduceMotion);
  const lift2 = useRingLift(scrollYProgress, 2, reduceMotion);
  const lift3 = useRingLift(scrollYProgress, 3, reduceMotion);
  // SVG exit trails off — HTML wrappers own post-gate motion.
  const y0 = useRingExit(unstickProgress, 0, lift0, reduceMotion);
  const y1 = useRingExit(unstickProgress, 1, lift1, reduceMotion);
  const y2 = useRingExit(unstickProgress, 2, lift2, reduceMotion);
  const y3 = lift3;
  const lifts = [y0, y1, y2, y3];

  const showField = layer === "all" || layer === "field";
  const showOuter = layer === "all" || layer === "outer";
  const showMid1 =
    layer === "all" || layer === "mid" || layer === "mid-1";
  const showMid2 =
    layer === "all" || layer === "mid" || layer === "mid-2";
  const showInner = layer === "all" || layer === "inner";

  return (
    <>
      <svg
        width={VIEW_W}
        height={VIEW_H}
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        preserveAspectRatio="xMidYMin slice"
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      >
        {showField ? (
          <defs>
            {/* Near-white FIELD_COLOR; soft crown lift. */}
            <linearGradient
              id="field-wash"
              gradientUnits="userSpaceOnUse"
              x1={0}
              y1={0}
              x2={0}
              y2={VIEW_H}
            >
              <stop offset="0" stopColor="#FFFFFF" />
              <stop offset="0.14" stopColor="#FEFFFF" />
              <stop offset="0.32" stopColor="#FCFDFE" />
              <stop offset="0.5" stopColor={FIELD_COLOR} />
              <stop offset="1" stopColor={FIELD_COLOR} />
            </linearGradient>
            <filter
              id="dust-soft"
              x="-40%"
              y="-40%"
              width="180%"
              height="180%"
              colorInterpolationFilters="sRGB"
            >
              <feGaussianBlur stdDeviation="0.45" />
            </filter>
          </defs>
        ) : null}

        {showField ? (
          <>
            <rect width={VIEW_W} height={VIEW_H} fill="url(#field-wash)" />
            <g filter="url(#dust-soft)">
              {DUST.map((d, i) => (
                <circle
                  key={i}
                  cx={d.x}
                  cy={d.y}
                  r={d.r}
                  fill="#2e3642"
                  fillOpacity={d.o}
                />
              ))}
            </g>
          </>
        ) : null}

        {showOuter ? (
          <Disc
            ring={RINGS[0]!}
            index={0}
            y={reduceMotion ? undefined : lifts[0]}
            reduceMotion={reduceMotion}
          />
        ) : null}

        {showMid1 ? (
          <Disc
            ring={RINGS[1]!}
            index={1}
            y={reduceMotion ? undefined : lifts[1]}
            reduceMotion={reduceMotion}
          />
        ) : null}

        {showMid2 ? (
          <Disc
            ring={RINGS[2]!}
            index={2}
            y={reduceMotion ? undefined : lifts[2]}
            reduceMotion={reduceMotion}
          />
        ) : null}

        {showInner ? (
          <Disc
            ring={RINGS[3]!}
            index={3}
            y={reduceMotion ? undefined : lifts[3]}
            reduceMotion={reduceMotion}
          />
        ) : null}
      </svg>
      {showField ? (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 paper-grain"
        />
      ) : null}
    </>
  );
}
