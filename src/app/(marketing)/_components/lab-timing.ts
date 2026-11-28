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
 * Permanent downward shift of the whole cluster (title + hub + cards + rings).
 * Applied at rest AND at sticky hold so resting sits ~200px lower without
 * faking the hold by starting already high.
 */
export const COMPOSITION_DOWN_PX = 200;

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
 * Smoothstep — symmetric in both directions so scrolling back up eases into
 * rest without the easeOutCubic “last bit snaps” feel.
 */
export function easeSettle(t: number) {
  return t * t * (3 - 2 * t);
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
