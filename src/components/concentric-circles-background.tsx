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
  /** Shared cool-blue body — depth comes from shadows/rims, not fill steps. */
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
 * Soft neumorphic rings: nearly-uniform cool blue fills; layered depth from
 * outer drop shadows + upper rim highlights (see ring-depth-desired.png).
 * No scroll wipe / horizon fog. Outermost fill blends radially into
 * FIELD_COLOR so the perimeter dissolves into the page (not a hard cut).
 */
/**
 * Feather width (SVG units) for the soft radial dissolve at the outer rim.
 * Kept inside the outermost band only (outside the r=560 ring + margin) so
 * inner neumorphic ridges stay crisp and only the perimeter dissolves.
 */
const OUTER_EDGE_FEATHER = 110;

const RINGS: Ring[] = [
  {
    r: 720,
    body: "#E8EDF4",
    farBlur: 48,
    farOp: 0.022,
    nearBlur: 10,
    nearOp: 0.024,
    rimPeak: 0.82,
    rimWidth: 2.1,
    shadePeak: 0.06,
  },
  {
    r: 560,
    body: "#E0E7F1",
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
    body: "#D8E1ED",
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
    body: "#D0DBE8",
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

function Disc({ ring, index }: { ring: Ring; index: number }) {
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

  return (
    <g>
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
      </defs>

      {/* Soft layered drop shadows — neumorphic ridge, not a color wipe. */}
      <circle cx={CX} cy={CY} r={ring.r} fill="#000" filter={`url(#${farId})`} />
      <circle cx={CX} cy={CY} r={ring.r} fill="#000" filter={`url(#${nearId})`} />
      <circle
        cx={CX}
        cy={CY}
        r={ring.r}
        fill={dissolveOuter ? `url(#${bodyFadeId})` : ring.body}
      />

      {/* Soft cool shade under the rim — subtle volume. */}
      <path
        d={arcPath(ring.r - 16, rimStart, rimEnd)}
        fill="none"
        stroke={`url(#${shadeGradId})`}
        strokeWidth={32}
        strokeLinecap="butt"
        filter={`url(#${shadeBlurId})`}
      />

      {/* Light feathered bloom, then thinner crisp hairline. */}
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
    </g>
  );
}

export function ConcentricCirclesBackground() {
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
          {/* Soft halo past the outermost rim — kills residual hard shadow cut. */}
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
            id="dust-soft"
            x="-40%"
            y="-40%"
            width="180%"
            height="180%"
            colorInterpolationFilters="sRGB"
          >
            <feGaussianBlur stdDeviation="0.45" />
          </filter>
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
        </defs>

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

        {RINGS.map((ring, index) => (
          <Disc key={ring.r} ring={ring} index={index} />
        ))}

        {/* Outer perimeter only: soft radial dissolve into the page field. */}
        <circle
          cx={CX}
          cy={CY}
          r={MAX_RING_R + 56}
          fill="url(#outer-edge-halo)"
          filter="url(#outer-halo-soft)"
        />
      </svg>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 paper-grain"
      />
    </>
  );
}
