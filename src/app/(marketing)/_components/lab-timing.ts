/**
 * Shared scroll-phase timing for the lab stage.
 * Kept dep-free so rings + scroll hooks can import without cycles.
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
 * Latest LINE_SCROLL end in lab-mind-map — lines have reached the hub.
 * Keep in sync with that file's LINE_SCROLL max end.
 */
export const LINES_COMPLETE_AT = 0.62;

/**
 * Quiet beat after lines hit the hub before outer composition releases.
 * HARD GATE: unstick is forbidden until lines are fully drawn + this buffer.
 */
export const UNSTICK_BUFFER = 0.1;

/** Outer rings / cards start easing out of sticky here — never earlier. */
export const UNSTICK_START = LINES_COMPLETE_AT + UNSTICK_BUFFER;
