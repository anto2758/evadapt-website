/**
 * Shared scroll-phase timing for the lab stage.
 * Kept dep-free so rings + scroll hooks + the scrollY gate test can import
 * without cycles.
 *
 * Phases (hard-ordered, no overlap):
 *   1. [0, SETTLE_AT]              — rise into mid sticky
 *   2. (SETTLE_AT, LINES_COMPLETE] — connector strokes draw; composition PINNED
 *   3. (LINES_COMPLETE, UNSTICK]   — quiet buffer; still PINNED
 *   4. [UNSTICK_START, 1]          — only then unstick / leave
 */

/** Scroll runway in vh. */
export const LAB_SCROLL_VH = 1100;

/**
 * Progress where the center disc finishes settling mid-screen.
 * Must end BEFORE any LINE_SCROLL start so rise never overlaps strokes.
 */
export const SETTLE_AT = 0.12;

/**
 * Overlapping staggered windows — lines draw to hub at slightly different speeds.
 * Every window starts AFTER SETTLE_AT so strokes only run while mid-pinned.
 */
export const LINE_SCROLL = [
  { start: 0.14, end: 0.54 },
  { start: 0.16, end: 0.58 },
  { start: 0.15, end: 0.56 },
  { start: 0.18, end: 0.62 },
] as const;

/** Latest LINE_SCROLL end — max line progress reaches 1 here. */
export const LINES_COMPLETE_AT = Math.max(
  ...LINE_SCROLL.map((w) => w.end)
) as number;

/**
 * Quiet beat after lines hit the hub before outer composition releases.
 * HARD GATE: unstick is forbidden until lines are fully drawn + this buffer.
 */
export const UNSTICK_BUFFER = 0.1;

/** Outer rings / cards start easing out of sticky here — never earlier. */
export const UNSTICK_START = LINES_COMPLETE_AT + UNSTICK_BUFFER;

/** Soft easeOutCubic — slows into the mid-screen sticky catch. */
export function easeSettle(t: number) {
  return 1 - (1 - t) * (1 - t) * (1 - t);
}

/** Smoothstep — gentle acceleration into the exit, no snap. */
export function easeUnstick(t: number) {
  return t * t * (3 - 2 * t);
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
  startOffsetVh: number,
  startOffsetPx = 0
): string {
  const eased = settleProgressAt(p);
  if (eased >= 1) return "0px";
  const t = 1 - eased;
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
 * has reached the hub — this is the "max line progress = 1" unstick gate
 * (full draw complete at LINES_COMPLETE_AT).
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
