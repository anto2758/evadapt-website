/**
 * scrollY gate proof — pure samples, no DOM.
 * Run: npm run test:scroll-gate
 *
 * Asserts the REAL sequence Anton requires:
 *   tiny settle → lines draw while pinned → buffer → slow unstick.
 * A gate that only freezes Y after a huge rise (old 22vh+150px) is a FAIL.
 */
import {
  compositionYAt,
  easeUnstick,
  isCompositionPinned,
  LAB_SCROLL_VH,
  LINE_SCROLL,
  LINES_COMPLETE_AT,
  minLineProgressAt,
  scrollPhaseAt,
  SETTLE_AT,
  SETTLE_RISE_PX,
  SETTLE_RISE_VH,
  UNSTICK_BUFFER,
  UNSTICK_START,
  unstickProgressAt,
} from "./lab-timing.ts";

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(msg);
}

function nearly(a: number, b: number, eps = 1e-9) {
  return Math.abs(a - b) <= eps;
}

// --- Sequence wiring ---
assert(SETTLE_AT < 0.08, `SETTLE_AT must be tiny, got ${SETTLE_AT}`);
assert(
  SETTLE_RISE_VH >= 8 && SETTLE_RISE_VH <= 16,
  `SETTLE_RISE_VH must leave a calm lower rest (8–16vh), got ${SETTLE_RISE_VH}`
);
assert(SETTLE_RISE_PX === 0, `SETTLE_RISE_PX must be 0, got ${SETTLE_RISE_PX}`);
// progress=0 must NOT look like end-of-settle (the regression Anton hit).
assert(
  compositionYAt(0) === `${SETTLE_RISE_VH}vh`,
  `mount/resting Y must be the full rise offset, got ${compositionYAt(0)}`
);
assert(
  compositionYAt(0) !== compositionYAt(SETTLE_AT),
  "resting layout must differ from settled sticky hold"
);
assert(
  LINES_COMPLETE_AT === Math.max(...LINE_SCROLL.map((w) => w.end)),
  `LINES_COMPLETE_AT must equal max LINE_SCROLL end (got ${LINES_COMPLETE_AT})`
);
assert(
  nearly(UNSTICK_START, LINES_COMPLETE_AT + UNSTICK_BUFFER),
  `UNSTICK_START must be lines-complete + buffer`
);
assert(
  UNSTICK_START < 0.6,
  `gate must finish in the first half of the runway so exit can ease slowly (got ${UNSTICK_START})`
);
assert(
  LAB_SCROLL_VH >= 600,
  `runway must stay long enough for a slow post-gate exit`
);

for (const w of LINE_SCROLL) {
  assert(
    w.start > SETTLE_AT,
    `LINE_SCROLL start ${w.start} must be after SETTLE_AT ${SETTLE_AT}`
  );
}

// Early scroll must enter the lines phase quickly (not 154vh later).
assert(
  scrollPhaseAt(SETTLE_AT + 0.001) === "lines",
  "right after settle must be lines phase"
);
assert(
  SETTLE_AT * LAB_SCROLL_VH <= 50,
  `settle must complete within ~50vh of scroll, got ${SETTLE_AT * LAB_SCROLL_VH}vh`
);
assert(
  LINE_SCROLL[0]!.start * LAB_SCROLL_VH <= 60,
  `first line must start within ~60vh of scroll, got ${LINE_SCROLL[0]!.start * LAB_SCROLL_VH}vh`
);

// Phase order across the runway.
assert(scrollPhaseAt(0) === "settle", "p=0 settle");
assert(scrollPhaseAt((SETTLE_AT + LINES_COMPLETE_AT) / 2) === "lines", "mid lines");
assert(
  scrollPhaseAt(LINES_COMPLETE_AT + UNSTICK_BUFFER / 2) === "buffer",
  "mid buffer"
);
assert(scrollPhaseAt(UNSTICK_START + 0.01) === "unstick", "after gate unstick");

// --- During line draw + buffer: NOTHING translates with scroll ---
const pinSamples = [
  SETTLE_AT,
  SETTLE_AT + 0.001,
  (SETTLE_AT + LINES_COMPLETE_AT) / 2,
  LINES_COMPLETE_AT - 0.01,
  LINES_COMPLETE_AT,
  LINES_COMPLETE_AT + UNSTICK_BUFFER / 2,
  UNSTICK_START,
];

const pinnedY = compositionYAt(SETTLE_AT);
assert(pinnedY === "0px", `settled compositionY must be literal 0px, got ${pinnedY}`);

// Micro-rise at p=0 must be small.
const startY = compositionYAt(0);
assert(
  startY === `${SETTLE_RISE_VH}vh` || startY.includes(`${SETTLE_RISE_VH}vh`),
  `p=0 rise must be SETTLE_RISE_VH only, got ${startY}`
);

for (const p of pinSamples) {
  assert(isCompositionPinned(p), `expected pinned at scrollYProgress=${p}`);
  assert(
    compositionYAt(p) === "0px",
    `composition must not translate during pin (p=${p}, y=${compositionYAt(p)})`
  );
  assert(
    unstickProgressAt(p) === 0,
    `unstick must stay 0 until after buffer (p=${p}, u=${unstickProgressAt(p)})`
  );
}

// Dense scan across the entire pin window — delta Y vs scroll must be zero.
for (let i = 0; i <= 500; i++) {
  const p = SETTLE_AT + (i / 500) * (UNSTICK_START - SETTLE_AT);
  assert(
    compositionYAt(p) === "0px",
    `scrollY scan: composition Y drifted at p=${p}`
  );
  assert(unstickProgressAt(p) === 0, `scrollY scan: unstick leaked at p=${p}`);
  assert(
    minLineProgressAt(p) >= 0,
    "line progress defined during pin"
  );
}

// Lines advance during the lines phase (not stuck at 0).
const midLines = (SETTLE_AT + LINES_COMPLETE_AT) / 2;
assert(
  minLineProgressAt(midLines) > 0 && minLineProgressAt(midLines) < 1,
  `mid-lines must be mid stroke progress, got ${minLineProgressAt(midLines)}`
);
assert(
  minLineProgressAt(LINES_COMPLETE_AT - 0.001) < 1,
  "slowest line must be < 1 before LINES_COMPLETE_AT"
);
assert(
  nearly(minLineProgressAt(LINES_COMPLETE_AT), 1),
  "all lines at progress=1 at LINES_COMPLETE_AT"
);
assert(
  nearly(minLineProgressAt(UNSTICK_START), 1),
  "all lines stay at 1 through the buffer"
);

// Unstick ONLY after lines + buffer; ease starts slow.
assert(unstickProgressAt(UNSTICK_START) === 0, "closed at UNSTICK_START");
assert(unstickProgressAt(UNSTICK_START + 0.001) > 0, "opens after UNSTICK_START");
assert(!isCompositionPinned(UNSTICK_START + 0.001), "pin releases after buffer");

const earlyExit = easeUnstick(0.15);
const midExit = easeUnstick(0.5);
assert(
  earlyExit < 0.01,
  `unstick ease must start near-still (ease(0.15)=${earlyExit})`
);
assert(midExit < 0.1, `unstick ease must still be slow at mid (ease(0.5)=${midExit})`);
assert(nearly(easeUnstick(1), 1), "unstick ease reaches 1");

// Pre-settle: composition still rising (not yet pinned).
assert(compositionYAt(0) !== "0px", "pre-settle composition starts offset");
assert(!isCompositionPinned(SETTLE_AT - 0.01), "not pinned before settle");

console.log(
  [
    "lab-timing.scrollY.test.ts PASS",
    `SETTLE_AT=${SETTLE_AT}`,
    `SETTLE_RISE_VH=${SETTLE_RISE_VH}`,
    `LINES_COMPLETE_AT=${LINES_COMPLETE_AT}`,
    `UNSTICK_START=${UNSTICK_START}`,
    `LAB_SCROLL_VH=${LAB_SCROLL_VH}`,
    `pin samples=${pinSamples.length}`,
    "dense scan=501",
  ].join(" | ")
);
