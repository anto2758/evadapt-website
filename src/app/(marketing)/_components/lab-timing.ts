/**
 * Shared scroll-phase timing for the lab stage.
 * Kept dep-free so rings + scroll hooks + the scrollY gate test can import
 * without cycles.
 *
 * Exact sequence (hard-ordered):
 *   1. [0, SETTLE_AT]                 — tiny micro-rise into sticky hold
 *   2. (SETTLE_AT, LINES_COMPLETE]    — connector strokes draw; composition PINNED
 *   3. (LINES_COMPLETE, UNSTICK]      — quiet buffer; still PINNED
 *   4. [UNSTICK_START, 1]             — ease out slowly into normal scroll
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
 * Resting → sticky hold offset (vh). Large enough that progress=0 reads as a
 * calm lower hero (title + hub clear of the nav — NOT already scrolled up),
 * small enough that the first-scroll rise still feels like a micro-settle
 * (not the old 22vh+150px page-scroll).
 */
export const SETTLE_RISE_VH = 12;
export const SETTLE_RISE_PX = 0;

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

/** Soft easeOutCubic — slows into the mid-screen sticky catch. */
export function easeSettle(t: number) {
  return 1 - (1 - t) * (1 - t) * (1 - t);
}

/**
 * Quintic ease-in — unstick starts almost still, then picks up pace slowly
 * into regular scroll speed (no snap to full speed).
 */
export function easeUnstick(t: number) {
  return t * t * t * t * t;
}

/** 0→1 settle progress for a raw scrollYProgress sample. */
export function settleProgressAt(p: number): number {
  if (p <= 0) return 0;
  if (p >= SETTLE_AT) return 1;
  return easeSettle(p / SETTLE_AT);
}

/**
 * Composition Y translate (CSS calc string) for a scrollYProgress sample.
 * After SETTLE_AT this is exactly `0px` — hard pin, no residual vh/px drift.
 */
export function compositionYAt(
  p: number,
  startOffsetVh: number = SETTLE_RISE_VH,
  startOffsetPx: number = SETTLE_RISE_PX
): string {
  const eased = settleProgressAt(p);
  if (eased >= 1) return "0px";
  const t = 1 - eased;
  if (startOffsetPx === 0) return `${t * startOffsetVh}vh`;
  return `calc(${t * startOffsetVh}vh + ${t * startOffsetPx}px)`;
}

/**
 * Raw unstick 0→1 (pre-spring). HARD GATE: exactly 0 until UNSTICK_START.
 */
export function unstickProgressAt(p: number): number {
  if (p <= UNSTICK_START) return 0;
  const t = Math.min(1, (p - UNSTICK_START) / (1 - UNSTICK_START));
  return easeUnstick(t);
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
