/**
 * Shared scroll-phase timing for the lab stage.
 * Kept dep-free so rings + scroll hooks + the scrollY gate test can import
 * without cycles.
 *
 * Exact sequence (hard-ordered):
 *   1. [0, SETTLE_AT]                 — tiny micro-rise into sticky hold
 *   2. (SETTLE_AT, LINES_COMPLETE]    — connector strokes draw; composition PINNED
 *   3. (LINES_COMPLETE, UNSTICK]      — quiet buffer; still PINNED
 *   4. [UNSTICK_START, UNSTICK_END]   — ≈1:1 leave; centre shares unstick ease
 *   5. (UNSTICK_END, 1]               — motion frozen off-screen (no remap)
 */

/** Scroll runway in vh — long enough for slow post-gate exit. */
export const LAB_SCROLL_VH = 900;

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
 */
export const UNSTICK_BUFFER = 0.06;

/** Outer rings / cards / title start easing out of sticky here — never earlier. */
export const UNSTICK_START = LINES_COMPLETE_AT + UNSTICK_BUFFER;

/**
 * Progress span after UNSTICK_START to finish the −100vh exit.
 * ≈ one viewport of the LAB_SCROLL_VH runway so leave ≈ 1:1 with scroll,
 * then freeze — no exotic remapping across the remaining deep sticky runway.
 */
export const UNSTICK_SPAN = 100 / LAB_SCROLL_VH;

/** Progress where exit motion values freeze at their off-screen end state. */
export const UNSTICK_END = UNSTICK_START + UNSTICK_SPAN;

/**
 * Smoothstep — symmetric in both directions so scrolling back up eases into
 * rest without the easeOutCubic “last bit snaps” feel.
 */
export function easeSettle(t: number) {
  return t * t * (3 - 2 * t);
}

/**
 * Smoothstep unstick — eases into leave (weight at the gate) and softens
 * the end. Not linear: the abrupt 0→scroll snap at UNSTICK_START is gone.
 * Mid is still 0.5; deep scroll still freezes at UNSTICK_END.
 */
export function easeUnstick(t: number) {
  return t * t * (3 - 2 * t);
}

/**
 * @deprecated Centre shares unstick smoothstep (EW-78). Kept as an alias so
 * old imports resolve — do not use for a separate race-ahead curve.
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
 * Smoothstep over UNSTICK_SPAN (weighted release), then frozen at 1 so
 * deep scroll does not keep remapping transforms (lag + fake accelerate).
 */
export function unstickProgressAt(p: number): number {
  if (p <= UNSTICK_START) return 0;
  if (p >= UNSTICK_END) return 1;
  const t = (p - UNSTICK_START) / UNSTICK_SPAN;
  return easeUnstick(t);
}

/**
 * Centre-disc progress 0→1 after UNSTICK_START — identical to unstick
 * smoothstep so gate exit hands off in unison (no ease-out lead/hitch).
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

/** Phase label for tests / debug. */
export function scrollPhaseAt(
  p: number
): "settle" | "lines" | "buffer" | "unstick" {
  if (p < SETTLE_AT) return "settle";
  if (p < LINES_COMPLETE_AT) return "lines";
  if (p <= UNSTICK_START) return "buffer";
  return "unstick";
}
