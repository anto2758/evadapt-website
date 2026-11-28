const CX = 756;
/** Low planetary horizon — sits near the Lab core hub in the first viewport. */
const CY = 1100;
export const VIEW_W = 1512;
/**
 * Tall enough for the full outermost disc (CY + r) plus far-shadow pad.
 * Cover height ≈ CY so the disc center (hub) lands on-screen near the
 * bottom of the first viewport; rings read a bit smaller than the old 982 cover.
 */
export const CIRCLES_COVER_H = 1120;
const MAX_RING_R = 720;
const FAR_SHADOW_PAD = Math.ceil(42 * 3.2 + 3 + 16);
export const VIEW_H = CY + MAX_RING_R + FAR_SHADOW_PAD;

type Ring = {
  r: number;
  /** Lit face near the apex. */
  lit: string;
  /** Body midtone — dark enough that a white rim can read. */
  body: string;
  /** Deep falloff toward the lower disc / outer edge. */
  deep: string;
  farBlur: number;
  farOp: number;
  nearBlur: number;
  nearOp: number;
  rimPeak: number;
  rimWidth: number;
  shadePeak: number;
};

/**
 * Mid/lower page field — near-white (old innermost body #FAFCFE).
 * One soft step above outermost disc body #F2F4FA. Crown wash lifts
 * gently brighter toward the top (see field-wash).
 */
export const FIELD_COLOR = "#FAFCFE";

/**
 * Same Neuronest ladder as before, reversed: near-white field outside,
 * cool blue stepping inward. Outer disc keeps old mid-ring tint (#F2F4FA)
 * so it still reads against the field. Soft shadows/rims unchanged.
 */
const RINGS: Ring[] = [
  {
    r: 720,
    lit: "#F6F9FD",
    body: "#F2F4FA",
    deep: "#ECF0F6",
    farBlur: 42,
    farOp: 0.018,
    nearBlur: 9,
    nearOp: 0.02,
    rimPeak: 0.82,
    rimWidth: 2.1,
    shadePeak: 0.06,
  },
  {
    r: 560,
    lit: "#EEF4F9",
    body: "#EAF0F6",
    deep: "#E4EAF3",
    farBlur: 34,
    farOp: 0.02,
    nearBlur: 8,
    nearOp: 0.022,
    rimPeak: 0.88,
    rimWidth: 1.9,
    shadePeak: 0.065,
  },
  {
    r: 405,
    lit: "#E6EBF3",
    body: "#E2E8F0",
    deep: "#DCE3ED",
    farBlur: 26,
    farOp: 0.022,
    nearBlur: 7,
    nearOp: 0.024,
    rimPeak: 0.9,
    rimWidth: 1.65,
    shadePeak: 0.07,
  },
  {
    r: 250,
    lit: "#DEE6F0",
    body: "#D8E0EA",
    deep: "#D2DAE5",
    farBlur: 18,
    farOp: 0.022,
    nearBlur: 5.5,
    nearOp: 0.024,
    rimPeak: 0.76,
    rimWidth: 1.35,
    shadePeak: 0.06,
  },
];

/** Outer → inner radii. Innermost (last) is never scroll-covered. */
export const RING_RADII = RINGS.map((ring) => ring.r);

/** How many rings accept a scroll cover (all but the center disc). */
export const COVERABLE_RING_COUNT = RINGS.length - 1;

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
      {/* Cool blue ambient — saturated enough to read under the light field. */}
      <feColorMatrix
        type="matrix"
        values={`0 0 0 0 0.10  0 0 0 0 0.30  0 0 0 0 0.58  0 0 0 ${opacity} 0`}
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
      x1={CX - spread * 720}
      y1={0}
      x2={CX + spread * 720}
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
  const fillId = `fill-${index}`;
  const rimGradId = `rim-g-${index}`;
  const shadeGradId = `shade-g-${index}`;
  const rimBlurId = `rim-b-${index}`;
  const shadeBlurId = `shade-b-${index}`;
  const rimStart = -174;
  const rimEnd = -6;

  return (
    <g>
      <defs>
        {shadowOnlyFilter(farId, ring.r, ring.farBlur, ring.farOp, 3)}
        {shadowOnlyFilter(nearId, ring.r, ring.nearBlur, ring.nearOp, 0.8)}

        <radialGradient
          id={fillId}
          gradientUnits="userSpaceOnUse"
          cx={CX}
          cy={CY - ring.r * 0.88}
          fx={CX}
          fy={CY - ring.r * 0.95}
          r={ring.r * 1.5}
        >
          <stop offset="0" stopColor={ring.lit} />
          <stop offset="0.2" stopColor={ring.lit} />
          <stop offset="0.5" stopColor={ring.body} />
          <stop offset="0.82" stopColor={ring.deep} />
          <stop offset="1" stopColor={ring.deep} />
        </radialGradient>

        {centerFadeStops(rimGradId, "#FFFFFF", ring.rimPeak, ring.r / 720)}
        {centerFadeStops(shadeGradId, "#3d5f82", ring.shadePeak, ring.r / 720)}

        <filter
          id={rimBlurId}
          x={CX - ring.r - 48}
          y={CY - ring.r - 48}
          width={ring.r * 2 + 96}
          height={ring.r + 80}
          filterUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feGaussianBlur stdDeviation="2.2" />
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
          <feGaussianBlur stdDeviation="12" />
        </filter>
      </defs>

      <circle cx={CX} cy={CY} r={ring.r} fill="#000" filter={`url(#${farId})`} />
      <circle cx={CX} cy={CY} r={ring.r} fill="#000" filter={`url(#${nearId})`} />
      <circle cx={CX} cy={CY} r={ring.r} fill={`url(#${fillId})`} />

      {/* Soft cool shade under the rim — subtle volume, not a gray stair. */}
      <path
        d={arcPath(ring.r - 20, rimStart, rimEnd)}
        fill="none"
        stroke={`url(#${shadeGradId})`}
        strokeWidth={40}
        strokeLinecap="butt"
        filter={`url(#${shadeBlurId})`}
      />

      {/* Light feathered bloom, then thinner crisp hairline. */}
      <path
        d={arcPath(ring.r - 0.4, rimStart, rimEnd)}
        fill="none"
        stroke={`url(#${rimGradId})`}
        strokeWidth={ring.rimWidth * 3.2}
        strokeLinecap="butt"
        opacity={0.4}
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

/** Even-odd annulus between two concentric radii. */
function annulusPath(outerR: number, innerR: number): string {
  return [
    `M ${CX - outerR} ${CY}`,
    `a ${outerR} ${outerR} 0 1 0 ${outerR * 2} 0`,
    `a ${outerR} ${outerR} 0 1 0 ${-outerR * 2} 0`,
    `M ${CX - innerR} ${CY}`,
    `a ${innerR} ${innerR} 0 1 1 ${innerR * 2} 0`,
    `a ${innerR} ${innerR} 0 1 1 ${-innerR * 2} 0`,
  ].join(" ");
}

/**
 * One field-colored fog per coverable ring. Amount 0→1 wipes upward from the
 * planetary horizon so the bottom of the visible arc disappears first.
 * Innermost disc is never passed here.
 */
function RingCoverOverlay({
  index,
  outerR,
  innerR,
  amount,
}: {
  index: number;
  outerR: number;
  innerR: number;
  amount: number;
}) {
  if (amount <= 0.001) return null;

  const fadeH = Math.max(36, outerR * 0.14);
  // amount 0: wipe sits at the horizon (nothing visible above CY).
  // amount 1: wipe reaches the top of this ring.
  const wipeTop = CY - amount * (outerR + fadeH * 0.35);
  const clipId = `ring-cover-clip-${index}`;
  const fadeId = `ring-cover-fade-${index}`;
  const pad = 24;

  return (
    <g aria-hidden="true" style={{ pointerEvents: "none" }}>
      <defs>
        <clipPath id={clipId} clipPathUnits="userSpaceOnUse">
          <path d={annulusPath(outerR, innerR)} clipRule="evenodd" />
        </clipPath>
        <linearGradient
          id={fadeId}
          gradientUnits="userSpaceOnUse"
          x1={0}
          y1={wipeTop}
          x2={0}
          y2={wipeTop + fadeH}
        >
          <stop offset="0" stopColor={FIELD_COLOR} stopOpacity="0" />
          <stop offset="0.45" stopColor={FIELD_COLOR} stopOpacity="0.72" />
          <stop offset="1" stopColor={FIELD_COLOR} stopOpacity="1" />
        </linearGradient>
      </defs>
      <g clipPath={`url(#${clipId})`}>
        <rect
          x={CX - outerR - pad}
          y={wipeTop}
          width={outerR * 2 + pad * 2}
          height={fadeH}
          fill={`url(#${fadeId})`}
        />
        <rect
          x={CX - outerR - pad}
          y={wipeTop + fadeH - 0.5}
          width={outerR * 2 + pad * 2}
          height={CY + outerR + pad - (wipeTop + fadeH) + 0.5}
          fill={FIELD_COLOR}
        />
      </g>
    </g>
  );
}

type ConcentricCirclesBackgroundProps = {
  /**
   * Cover amounts for each ring except the innermost (length COVERABLE_RING_COUNT).
   * 0 = fully visible, 1 = fully fogged from the horizon upward.
   */
  covers?: readonly number[];
};

export function ConcentricCirclesBackground({
  covers,
}: ConcentricCirclesBackgroundProps = {}) {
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
          {/* Near-white FIELD_COLOR; soft crown lift — same step sizes, flipped. */}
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

        {/* Per-ring field fog — outer first via staggered `covers`; center never listed. */}
        {RINGS.slice(0, COVERABLE_RING_COUNT).map((ring, index) => (
          <RingCoverOverlay
            key={`cover-${ring.r}`}
            index={index}
            outerR={ring.r}
            innerR={RINGS[index + 1].r}
            amount={covers?.[index] ?? 0}
          />
        ))}
      </svg>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 paper-grain"
      />
    </>
  );
}
