/**
 * Shared scroll-phase timing for the lab stage.
 * Kept dep-free so rings + scroll hooks + the scrollY gate test can import
 * without cycles.
 *
 * Exact sequence (hard-ordered):
 *   1. [0, SETTLE_AT]                 — tiny micro-rise into sticky hold
 *   2. (SETTLE_AT, LINES_COMPLETE]    — connector strokes draw; composition PINNED
 *   3. (LINES_COMPLETE, UNSTICK]      — quiet buffer; still PINNED
 *   4. [UNSTICK_START, UNSTICK_END]   — slow leave (~1.6× scroll); centre shares ease
 *   5. [PRE_EXPAND_START, PRE_EXPAND_END] — L sticky→unstick, then R same
 *   6. [HUB_EXPAND_START, HUB_EXPAND_END] — hub → square + white plate cycle
 *   7. [HUB_EXIT_START, HUB_EXIT_END] — Calibration fade/scale/collapse exit
 *   8. (HUB_EXIT_END, 1]              — exit pose frozen at invisible
 *
 * Expand is HARD-GATED on pre-expand: HUB_EXPAND_START === PRE_EXPAND_END.
 */

/** Scroll runway in vh — unstick + L/R sticky copy + fluid expand + exit. */
export const LAB_SCROLL_VH = 2000;

/**
 * Progress where the micro-rise finishes. Must end BEFORE any LINE_SCROLL
 * start so rise never overlaps strokes. Kept tiny so early scroll is lines,
 * not a big composition lift that feels like the page scrolling away.
 */
export const SETTLE_AT = 0.04;

/**
 * Sticky-hold hub Y as a fraction of the viewport (after the tiny rise).
 * Kept LOW so cards sit in the lower band with air under the nav — matching
 * the pre-gate calm resting hero. Mid-screen 0.5 jammed the composition high
 * with empty space below ("already scrolled up").
 */
export const SETTLE_HUB_FRAC = 0.78;

/**
 * Tiny first-scroll rise only (vh). Resting = sticky hold + this offset.
 * Sticky hold = stay at the post-rise Y during line draw — NOT start high.
 */
export const SETTLE_RISE_VH = 5;
export const SETTLE_RISE_PX = 0;

/**
 * Permanent downward shift of the shared sticky cluster (hub + rings + map
 * frame). Applied at rest AND at sticky hold. Circles ride this alone
 * (net −40px from the prior 135). Title + mind-map chrome add
 * TITLE_CARDS_EXTRA_UP_PX on top so they sit another 60px higher (net −100px).
 */
export const COMPOSITION_DOWN_PX = 95;

/**
 * Extra upward shift for title + mind-map chrome (cards, lines, nodes, tags,
 * hub stubs) in px. Circles / black hub disc stay on COMPOSITION_DOWN only.
 */
export const TITLE_CARDS_EXTRA_UP_PX = 60;

/**
 * Overlapping staggered windows — lines draw to hub while sticky/gated.
 * Every window starts AFTER SETTLE_AT so strokes only run while mid-pinned.
 * Compressed into the early runway so a normal wheel flick starts drawing.
 */
export const LINE_SCROLL = [
  { start: 0.05, end: 0.34 },
  { start: 0.055, end: 0.37 },
  { start: 0.05, end: 0.36 },
  { start: 0.06, end: 0.4 },
] as const;

/** Latest LINE_SCROLL end — every stroke has reached the hub. */
export const LINES_COMPLETE_AT = Math.max(
  ...LINE_SCROLL.map((w) => w.end)
) as number;

/**
 * Quiet beat after lines hit the hub before outer composition releases.
 * HARD GATE: unstick is forbidden until lines are fully drawn + this buffer.
 * Kept short (~36vh) so post-connect dead scroll does not feel stuck.
 */
export const UNSTICK_BUFFER = 0.02;

/** Outer rings / cards / title start easing out of sticky here — never earlier. */
export const UNSTICK_START = LINES_COMPLETE_AT + UNSTICK_BUFFER;

/**
 * Progress span after UNSTICK_START to finish the −100vh exit.
 * ~1.6 viewports of runway so leave is slower than 1:1 — motion eases in
 * over more scroll instead of racing once the buffer ends, then freezes.
 */
export const UNSTICK_VH = 160;
export const UNSTICK_SPAN = UNSTICK_VH / LAB_SCROLL_VH;

/** Progress where exit motion values freeze at their off-screen end state. */
export const UNSTICK_END = UNSTICK_START + UNSTICK_SPAN;

/**
 * Pre-expand after chrome unstick freezes: stem + hub stay while left copy
 * reveals, sticks, then slowly unsticks; only once left has scrolled away does
 * right appear and take the same sticky→slow-unstick fate. Expand stays gated
 * until PRE_EXPAND_END.
 */
export const PRE_EXPAND_VH = 340;
export const PRE_EXPAND_START = UNSTICK_END;
export const PRE_EXPAND_SPAN = PRE_EXPAND_VH / LAB_SCROLL_VH;
export const PRE_EXPAND_END = PRE_EXPAND_START + PRE_EXPAND_SPAN;

/**
 * Local windows inside pre-expand (0→1). Right must not start until left
 * finish unsticking (PRE_EXPAND_LEFT_UNSTICK_END).
 *
 *   LEFT:  reveal → sticky hold → slow unstick
 *   RIGHT: reveal → sticky hold → slow unstick → settle
 */
export const PRE_EXPAND_LEFT_REVEAL_END = 0.12;
export const PRE_EXPAND_LEFT_HOLD_END = 0.28;
export const PRE_EXPAND_LEFT_UNSTICK_END = 0.46;
/** @deprecated Prefer PRE_EXPAND_LEFT_UNSTICK_END — left fully gone. */
export const PRE_EXPAND_LEFT_END = PRE_EXPAND_LEFT_UNSTICK_END;

export const PRE_EXPAND_RIGHT_REVEAL_START = 0.48;
export const PRE_EXPAND_RIGHT_REVEAL_END = 0.6;
export const PRE_EXPAND_RIGHT_HOLD_END = 0.76;
export const PRE_EXPAND_RIGHT_UNSTICK_END = 0.94;
/** @deprecated Prefer PRE_EXPAND_RIGHT_REVEAL_START. */
export const PRE_EXPAND_RIGHT_START = PRE_EXPAND_RIGHT_REVEAL_START;
/** @deprecated Prefer PRE_EXPAND_RIGHT_UNSTICK_END. */
export const PRE_EXPAND_RIGHT_END = PRE_EXPAND_RIGHT_UNSTICK_END;
export const PRE_EXPAND_SETTLE_START = 0.95;

/** How far each line travels up while slowly unsticking (vh). */
export const PRE_EXPAND_UNSTICK_VH = 36;

/** @deprecated Alias — expand now starts only after pre-expand copy finishes. */
export const HUB_EXPAND_BUFFER = PRE_EXPAND_SPAN;
export const HUB_EXPAND_START = PRE_EXPAND_END;

/**
 * Progress span for hub morph + first open + three card cycles (~520vh).
 * Extra runway so morph / plate / face / the one side flip ease — no snaps.
 */
export const HUB_EXPAND_SPAN = 520 / LAB_SCROLL_VH;
export const HUB_EXPAND_END = HUB_EXPAND_START + HUB_EXPAND_SPAN;

/**
 * Post-Calibration continuous exit (~120vh). Cards finish at HUB_EXPAND_END;
 * this window fades / scales / collapses the seated plate before sticky
 * release — no opacity cliff into the next section.
 */
export const HUB_EXIT_VH = 120;
export const HUB_EXIT_START = HUB_EXPAND_END;
export const HUB_EXIT_SPAN = HUB_EXIT_VH / LAB_SCROLL_VH;
export const HUB_EXIT_END = HUB_EXIT_START + HUB_EXIT_SPAN;

/** Evadapt stem copy — left first, then right (word-by-word). */
export const PRE_EXPAND_LEFT_COPY =
  "Optimise yield on every calibrated line — catch the quiet drifts that turn healthy runs into lost batches.";
export const PRE_EXPAND_RIGHT_COPY =
  "Keep operators in control of the process so every correction lands while recovery is still possible.";

/**
 * Geometry from hub-expand-card.svg × HUB_EXPAND_SCALE (Anton: 250%).
 * Base SVG: dark 185², pad 7.5, white 395×199, rx 14 / 19.5.
 */
export const HUB_EXPAND_SCALE = 2.5;
export const HUB_EXPAND_DARK = 185 * HUB_EXPAND_SCALE; // 462.5
export const HUB_EXPAND_PAD = 7.5 * HUB_EXPAND_SCALE; // 18.75
export const HUB_EXPAND_WHITE_H = 199 * HUB_EXPAND_SCALE; // 497.5
export const HUB_EXPAND_WHITE_FULL = 395 * HUB_EXPAND_SCALE; // 987.5
export const HUB_EXPAND_WHITE_COLLAPSED =
  HUB_EXPAND_DARK + 2 * HUB_EXPAND_PAD; // 500
export const HUB_EXPAND_TEXT_W =
  HUB_EXPAND_WHITE_FULL - HUB_EXPAND_WHITE_COLLAPSED; // 487.5
export const HUB_EXPAND_DARK_RX = 14 * HUB_EXPAND_SCALE; // 35
export const HUB_EXPAND_PLATE_RX = 19.5 * HUB_EXPAND_SCALE; // 48.75
/** Resting hub disc diameter in CSS px (matches SVG r=14 × ~map scale). */
export const HUB_EXPAND_HUB_D = 28;

/**
 * Local expand progress where the vertical stem finishes fading.
 * Stem stays through morph + first open; gone once card 0 is fully expanded.
 */
export const HUB_EXPAND_STEM_FADE_START = 0.34;
export const HUB_EXPAND_STEM_FADE_END = 0.44;

/**
 * Smoothstep — symmetric in both directions so scrolling back up eases into
 * rest without the easeOutCubic “last bit snaps” feel.
 */
export function easeSettle(t: number) {
  return t * t * (3 - 2 * t);
}

/**
 * Ease-in-out cubic unstick — heavier weight at the gate than smoothstep so
 * the composition eases into leave over more scroll (no fast mid snap).
 * Mid is still 0.5; deep scroll still freezes at UNSTICK_END.
 */
export function easeUnstick(t: number) {
  const x = Math.min(1, Math.max(0, t));
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

/**
 * @deprecated Centre shares unstick ease-in-out cubic (EW-78). Kept as an
 * alias so old imports resolve — do not use for a separate race-ahead curve.
 */
export function easeCenterSlow(t: number) {
  return easeUnstick(t);
}

/**
 * How far the centre disc travels toward mid (vh). Hub sticky-hold is ~0.78;
 * ~0.5 mid needs ~28vh — a bit more clears COMPOSITION_DOWN visually.
 * Progress matches unstick; smaller travel keeps the disc mid while chrome
 * leaves (−100vh) — no independent ease-out race at the gate.
 */
export const CENTER_TRAVEL_VH = 34;

/** 0→1 settle progress for a raw scrollYProgress sample. */
export function settleProgressAt(p: number): number {
  if (p <= 0) return 0;
  if (p >= SETTLE_AT) return 1;
  return easeSettle(p / SETTLE_AT);
}

/**
 * Staggered ring-lift start inside the settle window. Must stay `< SETTLE_AT`
 * for every ring — a start at/after SETTLE_AT snapped cards + centre discs.
 */
export function ringLiftStart(index: number): number {
  return (SETTLE_AT * index) / 4;
}

/** Peak lift in px for ring `index` (outer lifts most). */
export function ringLiftPx(index: number): number {
  return -(22 - index * 4);
}

/**
 * Continuous ring-lift Y (px). Smoothsteps to peak by SETTLE_AT, then holds.
 * Same curve drives SVG rings and mind-map hubLockY.
 */
export function ringLiftAt(p: number, index: number): number {
  const lift = ringLiftPx(index);
  const start = ringLiftStart(index);
  if (p <= start) return 0;
  if (p >= SETTLE_AT) return lift;
  const t = (p - start) / (SETTLE_AT - start);
  return lift * easeSettle(t);
}

/**
 * Composition Y translate (CSS calc string) for a scrollYProgress sample.
 * Always the same `calc()` shape (never switches to bare `0px`) so Framer
 * doesn't snap when crossing SETTLE_AT in either direction. Sticky hold keeps
 * COMPOSITION_DOWN_PX; resting adds the tiny rise on top.
 */
export function compositionYAt(
  p: number,
  startOffsetVh: number = SETTLE_RISE_VH,
  startOffsetPx: number = SETTLE_RISE_PX,
  baseDownPx: number = COMPOSITION_DOWN_PX
): string {
  const eased = settleProgressAt(p);
  const t = 1 - Math.min(1, Math.max(0, eased));
  const yVh = t * startOffsetVh;
  const yPx = t * startOffsetPx + baseDownPx;
  return `calc(${yVh}vh + ${yPx}px)`;
}

/**
 * Raw unstick 0→1. HARD GATE: exactly 0 until UNSTICK_START.
 * Ease-in-out cubic over UNSTICK_SPAN (soft weighted release), then frozen
 * at 1 so deep scroll does not keep remapping transforms.
 */
export function unstickProgressAt(p: number): number {
  if (p <= UNSTICK_START) return 0;
  if (p >= UNSTICK_END) return 1;
  const t = (p - UNSTICK_START) / UNSTICK_SPAN;
  return easeUnstick(t);
}

/**
 * Centre-disc progress 0→1 after UNSTICK_START — identical to unstick
 * ease so gate exit hands off in unison (no ease-out lead/hitch).
 * Smaller CENTER_TRAVEL_VH still parks the disc mid while chrome leaves.
 */
export function centerSlowProgressAt(p: number): number {
  return unstickProgressAt(p);
}

/** CSS vh Y for the centre disc (upward, capped travel). */
export function centerSlowYAt(p: number): string {
  return `${-CENTER_TRAVEL_VH * centerSlowProgressAt(p)}vh`;
}

/**
 * Outermost ring exit travel (vh) — matches useCompositionUnstick (−100vh).
 * Mid rings interpolate between this and the sticky centre travel.
 */
export const OUTER_EXIT_VH = 100;

/**
 * 2nd + 3rd smallest rings (indices 1–2) always sit between the nonsticky
 * outermost (OUTER_EXIT_VH unstick) and the sticky-rising centre
 * (CENTER_TRAVEL_VH × shared unstick). Natural fractions from outer → centre:
 *   index 1 (larger mid)  → 1/3
 *   index 2 (smaller mid) → 2/3
 * Framer must not invent the spacing — Y is pure lerp of those two.
 */
export const MID_RING_FRAC_NEAR_OUTER = 1 / 3;
export const MID_RING_FRAC_NEAR_CENTRE = 2 / 3;
/** Underbelly wash sits at the midpoint of the outer↔centre span. */
export const MID_RING_FRAC_UNDERBELLY = 1 / 2;

/**
 * @deprecated Lag-power trail removed (EW-74). Mid Y is outer↔centre lerp.
 * Kept so old imports resolve; value unused by motion.
 */
export const MID_RING_LAG_POWER = 1;
/** @deprecated Hard park delay — always 0. */
export const MID_RING_SCROLL_DELAY = 0;
/** @deprecated alias of MID_RING_SCROLL_DELAY. */
export const MID_RING_TRAIL_DELAY = MID_RING_SCROLL_DELAY;
/**
 * @deprecated Mid no longer scales centre travel alone; lerp uses both ends.
 */
export const MID_RING_TRAVEL_FRAC = 1;
/** Unstick progress where mid-ring fade begins / completes. */
export const MID_RING_FADE_START = 0.12;
export const MID_RING_FADE_END = 0.85;

/**
 * Innermost disc shares the mid/outer exit fade window (EW-87) — same
 * unstick progress + smoothstep so all concentric rings fade in unison.
 * @deprecated Prefer MID_RING_FADE_START; kept for call-site compat.
 */
export const INNER_FADE_START = MID_RING_FADE_START;
/** @deprecated Prefer MID_RING_FADE_END. */
export const INNER_FADE_END = MID_RING_FADE_END;

/** Absolute upward travel (vh) for the outermost ring at progress p. */
export function outerExitVhAt(p: number): number {
  return OUTER_EXIT_VH * unstickProgressAt(p);
}

/** Absolute upward travel (vh) for the centre disc at progress p. */
export function centerTravelVhAt(p: number): number {
  return CENTER_TRAVEL_VH * centerSlowProgressAt(p);
}

/**
 * Mid-ring upward travel (vh) — lerp(outer, centre, frac).
 * frac=0 → outermost; frac=1 → centre; natural mid fracs are 1/3 and 2/3.
 */
export function midRingBetweenVhAt(p: number, frac: number): number {
  const f = Math.min(1, Math.max(0, frac));
  const outer = outerExitVhAt(p);
  const centre = centerTravelVhAt(p);
  return outer + f * (centre - outer);
}

/** CSS vh Y for a mid ring at the given outer→centre fraction. */
export function midRingBetweenYAt(p: number, frac: number): string {
  return `${-midRingBetweenVhAt(p, frac)}vh`;
}

/**
 * @deprecated use midRingBetweenVhAt(p, MID_RING_FRAC_NEAR_CENTRE).
 * Was lag-power centre trail; now the near-centre mid fraction.
 */
export function midRingTravelVhAt(p: number): number {
  return midRingBetweenVhAt(p, MID_RING_FRAC_NEAR_CENTRE);
}

/**
 * @deprecated use midRingBetweenYAt.
 */
export function midRingTrailYAt(p: number): string {
  return midRingBetweenYAt(p, MID_RING_FRAC_NEAR_CENTRE);
}

/**
 * @deprecated Mid no longer has an independent 0→1 trail; unstick drives fade.
 * Returns unstick progress for call-site compat.
 */
export function midRingTrailProgressAt(p: number): number {
  return unstickProgressAt(p);
}

/**
 * @deprecated use midRingBetweenVhAt — interprets t as unstick progress sample
 * at UNSTICK_START + t * UNSTICK_SPAN with near-centre frac.
 */
export function midRingTrailFromUnstickT(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const p = UNSTICK_START + t * UNSTICK_SPAN;
  // Normalize to 0→1 of near-centre mid travel vs its end value.
  const end = midRingBetweenVhAt(UNSTICK_END, MID_RING_FRAC_NEAR_CENTRE);
  if (end <= 0) return 1;
  return midRingBetweenVhAt(p, MID_RING_FRAC_NEAR_CENTRE) / end;
}

/**
 * @deprecated alias of midRingTrailFromUnstickT.
 */
export function midRingTrailFromCenter(c: number): number {
  return midRingTrailFromUnstickT(c);
}

/** Mid-ring opacity — holds, then fades out over unstick progress. */
export function midRingFadeOpacityAt(p: number): number {
  const t = unstickProgressAt(p);
  if (t <= MID_RING_FADE_START) return 1;
  if (t >= MID_RING_FADE_END) return 0;
  const u = (t - MID_RING_FADE_START) / (MID_RING_FADE_END - MID_RING_FADE_START);
  return 1 - u * u * (3 - 2 * u);
}

/**
 * Innermost disc opacity — identical to mid/outer ring exit fade (EW-87).
 * Same unstick gate, window, and smoothstep; no late mid-screen hold.
 */
export function innerFadeOpacityAt(p: number): number {
  return midRingFadeOpacityAt(p);
}

/**
 * Relative chrome↔centre travel the stem must grow (vh). Tip rides the
 * forks' −OUTER_EXIT_VH layer while the hub rides −CENTER_TRAVEL_VH — extend
 * by the difference so the tip stays glued (no 100vh overshoot).
 */
export const STEM_RELATIVE_EXIT_VH = OUTER_EXIT_VH - CENTER_TRAVEL_VH;

/**
 * Map-frame height in CSS vh units → SVG Y for the relative stem stretch.
 * Prefer stemUnstickSvgFromMapPx when the frame is px-capped (dvh formula
 * under-stretches and the tip stops short of the hub).
 */
export function stemUnstickSvg(mapHVh: number, vbH: number): number {
  if (!(mapHVh > 0)) return 0;
  return (STEM_RELATIVE_EXIT_VH / mapHVh) * vbH;
}

/**
 * Measured map-frame px + viewport px → SVG Y. Correct when `min(dvh, px-cap)`
 * binds the px cap so a fixed dvh constant would leave the tip short.
 */
export function stemUnstickSvgFromMapPx(
  mapHPx: number,
  viewportHPx: number,
  vbH: number
): number {
  if (!(mapHPx > 0) || !(viewportHPx > 0)) return 0;
  const mapHVh = (mapHPx / viewportHPx) * 100;
  return stemUnstickSvg(mapHVh, vbH);
}

/**
 * Stem stretch 0→1 from unstick progress. Identity with shared unstick —
 * no power-curve lag or catch-up overshoot vs the hub.
 */
export function stemStretchAt(unstickEased: number): number {
  return Math.min(1, Math.max(0, unstickEased));
}

/** Single line window progress 0→1 for a scrollYProgress sample. */
export function lineProgressAt(
  p: number,
  start: number,
  end: number
): number {
  if (p <= start) return 0;
  if (p >= end) return 1;
  return (p - start) / (end - start);
}

/**
 * Furthest-ahead arm progress (Math.max). Hits 1 as soon as the fastest
 * window finishes — useful for stem nodes, NOT the unstick gate.
 */
export function maxLineProgressAt(p: number): number {
  let max = 0;
  for (const w of LINE_SCROLL) {
    const v = lineProgressAt(p, w.start, w.end);
    if (v > max) max = v;
  }
  return max;
}

/**
 * Furthest-behind arm progress (Math.min). Equals 1 only when EVERY stroke
 * has reached the hub — full draw complete at LINES_COMPLETE_AT.
 */
export function minLineProgressAt(p: number): number {
  let min = 1;
  for (const w of LINE_SCROLL) {
    const v = lineProgressAt(p, w.start, w.end);
    if (v < min) min = v;
  }
  return min;
}

/**
 * True while the composition must not translate with scroll:
 * settled, and not yet past lines-complete + buffer.
 */
export function isCompositionPinned(p: number): boolean {
  return p >= SETTLE_AT && p <= UNSTICK_START;
}

/** Linear 0→1 pre-expand progress (stem copy gate). 0 until unstick freezes. */
export function preExpandProgressAt(p: number): number {
  if (p <= PRE_EXPAND_START) return 0;
  if (p >= PRE_EXPAND_END) return 1;
  return (p - PRE_EXPAND_START) / PRE_EXPAND_SPAN;
}

function smooth01(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
}

function segment01(e: number, a: number, b: number): number {
  if (b <= a) return e >= b ? 1 : 0;
  if (e <= a) return 0;
  if (e >= b) return 1;
  return smooth01((e - a) / (b - a));
}

/** Per-side stem-copy pose: word reveal while sticky, then slow unstick. */
export type PreExpandSidePose = {
  /** 0→1 word-by-word reveal (holds at 1 through sticky + unstick). */
  wordProgress: number;
  /** Line opacity (1 while sticky; fades through unstick). */
  opacity: number;
  /** Vertical travel in vh (0 sticky; negative while slowly unsticking). */
  yVh: number;
};

function sidePoseAt(
  e: number,
  revealStart: number,
  revealEnd: number,
  holdEnd: number,
  unstickEnd: number
): PreExpandSidePose {
  if (e <= revealStart) {
    return { wordProgress: 0, opacity: 0, yVh: 0 };
  }
  const wordProgress =
    e >= revealEnd
      ? 1
      : smooth01((e - revealStart) / (revealEnd - revealStart));
  if (e <= holdEnd) {
    return { wordProgress, opacity: 1, yVh: 0 };
  }
  if (e >= unstickEnd) {
    return { wordProgress: 1, opacity: 0, yVh: -PRE_EXPAND_UNSTICK_VH };
  }
  const u = segment01(e, holdEnd, unstickEnd);
  return {
    wordProgress: 1,
    opacity: 1 - u,
    yVh: -PRE_EXPAND_UNSTICK_VH * u,
  };
}

export function preExpandLeftPoseAt(p: number): PreExpandSidePose {
  return sidePoseAt(
    preExpandProgressAt(p),
    0,
    PRE_EXPAND_LEFT_REVEAL_END,
    PRE_EXPAND_LEFT_HOLD_END,
    PRE_EXPAND_LEFT_UNSTICK_END
  );
}

export function preExpandRightPoseAt(p: number): PreExpandSidePose {
  return sidePoseAt(
    preExpandProgressAt(p),
    PRE_EXPAND_RIGHT_REVEAL_START,
    PRE_EXPAND_RIGHT_REVEAL_END,
    PRE_EXPAND_RIGHT_HOLD_END,
    PRE_EXPAND_RIGHT_UNSTICK_END
  );
}

/** 0→1 word-reveal progress for the left stem line (runs first). */
export function preExpandLeftProgressAt(p: number): number {
  return preExpandLeftPoseAt(p).wordProgress;
}

/** 0→1 word-reveal progress for the right stem line (after left is gone). */
export function preExpandRightProgressAt(p: number): number {
  return preExpandRightPoseAt(p).wordProgress;
}

/** Stem-copy shell presence: in after chrome unstick, out as hub expand begins. */
export function preExpandCopyOpacityAt(p: number): number {
  const e = preExpandProgressAt(p);
  if (e <= 0) return 0;
  if (p <= HUB_EXPAND_START) return 1;
  const expand = (p - HUB_EXPAND_START) / HUB_EXPAND_SPAN;
  if (expand >= 0.08) return 0;
  return 1 - expand / 0.08;
}

/**
 * Linear 0→1 hub-expand progress. Scroll-scrubbed (no outer ease) so flips
 * stay under the wheel; sub-phases ease inside hubExpandPoseAt.
 * HARD GATE: stays 0 through the whole pre-expand copy window.
 * Caps at 1 once cards finish — exit is a separate window after.
 */
export function hubExpandProgressAt(p: number): number {
  if (p <= HUB_EXPAND_START) return 0;
  if (p >= HUB_EXPAND_END) return 1;
  return (p - HUB_EXPAND_START) / HUB_EXPAND_SPAN;
}

/**
 * Linear 0→1 post-Calibration exit progress. Starts only after all four
 * cards have seated (HUB_EXPAND_END); freezes at 1 past HUB_EXIT_END.
 */
export function hubExpandExitProgressAt(p: number): number {
  if (p <= HUB_EXIT_START) return 0;
  if (p >= HUB_EXIT_END) return 1;
  return (p - HUB_EXIT_START) / HUB_EXIT_SPAN;
}

/** Stem/chrome opacity 1→0 after the first card has opened. */
export function hubExpandStemOpacityAt(p: number): number {
  const e = hubExpandProgressAt(p);
  if (e <= HUB_EXPAND_STEM_FADE_START) return 1;
  if (e >= HUB_EXPAND_STEM_FADE_END) return 0;
  const t =
    (e - HUB_EXPAND_STEM_FADE_START) /
    (HUB_EXPAND_STEM_FADE_END - HUB_EXPAND_STEM_FADE_START);
  return 1 - t * t * (3 - 2 * t);
}

function clamp01(t: number): number {
  return Math.min(1, Math.max(0, t));
}

/**
 * Longer ease-in-out (quint) — heavier weight at both ends than smoothstep,
 * so morph / plate / face feel fluid rather than snappy mid-scroll.
 */
function easeExpand(t: number): number {
  const x = clamp01(t);
  return x < 0.5
    ? 16 * x * x * x * x * x
    : 1 - Math.pow(-2 * x + 2, 5) / 2;
}

/** Soft segment inside [a,b] of local expand progress. */
function seg(e: number, a: number, b: number): number {
  if (b <= a) return e >= b ? 1 : 0;
  return easeExpand(clamp01((e - a) / (b - a)));
}

/**
 * Scroll-driven pose for the hub → square + white-plate sequence.
 *
 * Local e ∈ [0,1]:
 *   0.00–0.22  circle → square morph; white plate width tracks tile+pad
 *   0.12–0.36  text plate opens right (card 0) — SAME window as centering
 *   0.22–0.38  icon + text fade in
 *   then cards 1..3: plate stays full; icons/copy crossfade each cycle.
 *   Side flips ONCE only — between cards 1→2 (indices). Cards 0–1 seat at
 *   +1 (tile left / text right); cards 2–3 seat at −1. Same-side cycles
 *   keep plateSide latched; the one L↔R slide keeps dwell + edge ease.
 *
 * Grow + center share one interpolation (assemblyCenter latches with expand).
 * Card icons/copy crossfade via cardOpacities (no hard cut / flicker).
 */
export type HubExpandPose = {
  /** Overall presence (0 before start; fades 1→0 over hub-exit). */
  visible: number;
  /** Uniform scale of the assembly (1 seated; eases down over hub-exit). */
  scale: number;
  /** 0 = resting hub circle, 1 = full dark square. */
  morph: number;
  /** Opacity of the original SVG hub disc (fades as morph starts). */
  hubCircleOpacity: number;
  /** 0 = tile+pad only, 1 = full white plate (text column open). */
  plateExpand: number;
  /**
   * Continuous side bias ∈ [-1, 1]: +1 = tile left / text right,
   * −1 = tile right / text left.
   */
  plateSide: number;
  /** Dominant card 0..3 (highest opacity). */
  cardIndex: number;
  /** Per-card opacities for icon+copy crossfade (sum ≈ 1 when open). */
  cardOpacities: readonly [number, number, number, number];
  /** Global icon gate (first-open reveal); flips use cardOpacities. */
  iconOpacity: number;
  /** Global text gate (first-open reveal); flips use cardOpacities. */
  textOpacity: number;
  /**
   * 0 = face #202020, 1 = face #ECECEC — continuous morph (no overlay snap).
   * Also drives face-shadow strength (1 → shadow, 0 → none).
   */
  faceLight: number;
  /**
   * 0 = keep tile on hub centre; 1 = shift by −plateCenter so the white
   * plate is viewport-centred. Latches on with first expand; stays 1.
   */
  assemblyCenter: number;
};

function emptyCardOps(): [number, number, number, number] {
  return [0, 0, 0, 0];
}

function soloCardOps(index: number, amount: number): [number, number, number, number] {
  const ops: [number, number, number, number] = [0, 0, 0, 0];
  ops[Math.min(3, Math.max(0, index))] = amount;
  return ops;
}

function blendCardOps(
  prev: number,
  next: number,
  prevAmount: number,
  nextAmount: number
): [number, number, number, number] {
  const ops: [number, number, number, number] = [0, 0, 0, 0];
  ops[Math.min(3, Math.max(0, prev))] = prevAmount;
  ops[Math.min(3, Math.max(0, next))] = nextAmount;
  return ops;
}

const HUB_CARD_COUNT = 4;

/** Card face tones — must match HUB_EXPAND_CARDS order in hub-expand-card.tsx. */
const HUB_CARD_FACE_LIGHT = [0, 1, 1, 0] as const;

function faceLightForCard(index: number): number {
  return HUB_CARD_FACE_LIGHT[Math.min(HUB_CARD_COUNT - 1, Math.max(0, index))]!;
}

/** Smoothstep — slows into both ends; velocity stays positive mid-path. */
function easeSide(t: number): number {
  const x = clamp01(t);
  return x * x * (3 - 2 * x);
}

/**
 * First-card local window ends here; cycles for cards 1..3 fill the rest.
 * Keep in sync with hubExpandPoseAt branches + stem-fade window.
 */
export const HUB_EXPAND_FIRST_OPEN_END = 0.4;

/**
 * Only card index ≥ this seats the tile on the opposite side.
 * Cards 0–1 stay +1; the single L↔R slide runs on the 1→2 cycle.
 */
export const HUB_EXPAND_SIDE_FLIP_AT = 2;

/** plateSide for a settled card: +1 before the flip index, −1 from it on. */
export function hubExpandPlateSideForCard(index: number): number {
  return index < HUB_EXPAND_SIDE_FLIP_AT ? 1 : -1;
}

/**
 * Cycle-local windows: dwell → eased content (and maybe side) slide → dwell.
 * 0.32 each end ≈ 64% seat hold / 36% slide — long post-extend scroll buffer
 * before the next card moves (was 0.22; earlier 0.14).
 */
export const HUB_EXPAND_FLIP_DWELL = 0.32;
export const HUB_EXPAND_FLIP_SLIDE_END = 1 - HUB_EXPAND_FLIP_DWELL;

/** Seated Calibration pose — shared by end-of-expand dwell and exit start. */
function hubExpandSeatedCalibration(): HubExpandPose {
  return {
    visible: 1,
    scale: 1,
    morph: 1,
    hubCircleOpacity: 0,
    plateExpand: 1,
    plateSide: hubExpandPlateSideForCard(HUB_CARD_COUNT - 1),
    cardIndex: HUB_CARD_COUNT - 1,
    cardOpacities: soloCardOps(HUB_CARD_COUNT - 1, 1),
    iconOpacity: 1,
    textOpacity: 1,
    faceLight: faceLightForCard(HUB_CARD_COUNT - 1),
    assemblyCenter: 1,
  };
}

export function hubExpandPoseAt(p: number): HubExpandPose {
  const e = hubExpandProgressAt(p);
  if (e <= 0) {
    return {
      visible: 0,
      scale: 1,
      morph: 0,
      hubCircleOpacity: 1,
      plateExpand: 0,
      plateSide: 1,
      cardIndex: 0,
      cardOpacities: emptyCardOps(),
      iconOpacity: 0,
      textOpacity: 0,
      faceLight: 0,
      assemblyCenter: 0,
    };
  }

  // Post-Calibration exit — continuous fade / scale / plate collapse.
  // Must run before the sticky runway ends so release never hard-cuts.
  const exit = hubExpandExitProgressAt(p);
  if (exit > 0) {
    const t = easeExpand(exit);
    const seated = hubExpandSeatedCalibration();
    return {
      ...seated,
      visible: 1 - t,
      scale: 1 - 0.14 * t,
      // Collapse text column first; tile stays square (no card redesign).
      plateExpand: 1 - t,
      textOpacity: 1 - t,
    };
  }

  // Long morph — plate base width tracks this same curve in the card.
  const morph = seg(e, 0, 0.22);
  const hubCircleOpacity = 1 - seg(e, 0, 0.14);

  // Card 0 open (right). Width growth + viewport centering share one window.
  if (e < HUB_EXPAND_FIRST_OPEN_END) {
    const plateExpand = seg(e, 0.12, 0.36);
    const textOpacity = seg(e, 0.22, 0.38);
    const iconOpacity = seg(e, 0.22, 0.38);
    const content = Math.min(iconOpacity, textOpacity);
    const assemblyCenter = e >= 0.12 ? 1 : 0;
    return {
      visible: 1,
      scale: 1,
      morph,
      hubCircleOpacity,
      plateExpand,
      plateSide: 1,
      cardIndex: 0,
      cardOpacities: soloCardOps(0, content),
      iconOpacity,
      textOpacity,
      faceLight: faceLightForCard(0),
      assemblyCenter,
    };
  }

  // Cards 1..3: plate stays full; content crossfades each cycle.
  // Side flips once only (card 1→2); same-side cycles latch plateSide.
  const afterFirst = e - HUB_EXPAND_FIRST_OPEN_END;
  const cycle = (1 - HUB_EXPAND_FIRST_OPEN_END) / (HUB_CARD_COUNT - 1);
  const flipIndex = Math.min(
    HUB_CARD_COUNT - 2,
    Math.floor(afterFirst / cycle)
  );
  const nextIndex = flipIndex + 1;
  const local = (afterFirst - flipIndex * cycle) / cycle; // 0→1 inside cycle
  const prevIndex = nextIndex - 1;
  const prevSide = hubExpandPlateSideForCard(prevIndex);
  const nextSide = hubExpandPlateSideForCard(nextIndex);
  const prevLight = faceLightForCard(prevIndex);
  const nextLight = faceLightForCard(nextIndex);

  // Hold at previous L/R seat before the slide.
  if (local < HUB_EXPAND_FLIP_DWELL) {
    return {
      visible: 1,
      scale: 1,
      morph: 1,
      hubCircleOpacity: 0,
      plateExpand: 1,
      plateSide: prevSide,
      cardIndex: prevIndex,
      cardOpacities: soloCardOps(prevIndex, 1),
      iconOpacity: 1,
      textOpacity: 1,
      faceLight: prevLight,
      assemblyCenter: 1,
    };
  }

  // Continuous slide — edge ease slows into seats; no mid pause / collapse.
  if (local < HUB_EXPAND_FLIP_SLIDE_END) {
    const u = easeSide(
      (local - HUB_EXPAND_FLIP_DWELL) /
        (HUB_EXPAND_FLIP_SLIDE_END - HUB_EXPAND_FLIP_DWELL)
    );
    const plateSide = prevSide + (nextSide - prevSide) * u;
    const faceLight = prevLight + (nextLight - prevLight) * u;
    // True crossfade — both cards share opacity so mid never blanks.
    const prevAmount = 1 - u;
    const nextAmount = u;
    const cardIndex = u < 0.5 ? prevIndex : nextIndex;
    return {
      visible: 1,
      scale: 1,
      morph: 1,
      hubCircleOpacity: 0,
      plateExpand: 1,
      plateSide,
      cardIndex,
      cardOpacities: blendCardOps(prevIndex, nextIndex, prevAmount, nextAmount),
      iconOpacity: 1,
      textOpacity: 1,
      faceLight,
      assemblyCenter: 1,
    };
  }

  // Short dwell at next L/R seat (Calibration when nextIndex === 3).
  return {
    visible: 1,
    scale: 1,
    morph: 1,
    hubCircleOpacity: 0,
    plateExpand: 1,
    plateSide: nextSide,
    cardIndex: nextIndex,
    cardOpacities: soloCardOps(nextIndex, 1),
    iconOpacity: 1,
    textOpacity: 1,
    faceLight: nextLight,
    assemblyCenter: 1,
  };
}

/** Phase label for tests / debug. */
export function scrollPhaseAt(
  p: number
):
  | "settle"
  | "lines"
  | "buffer"
  | "unstick"
  | "pre-expand"
  | "hub-expand"
  | "hub-exit"
  | "done" {
  if (p < SETTLE_AT) return "settle";
  if (p < LINES_COMPLETE_AT) return "lines";
  if (p <= UNSTICK_START) return "buffer";
  if (p < PRE_EXPAND_START) return "unstick";
  if (p < HUB_EXPAND_START) return "pre-expand";
  if (p <= HUB_EXPAND_END) return "hub-expand";
  if (p <= HUB_EXIT_END) return "hub-exit";
  return "done";
}
