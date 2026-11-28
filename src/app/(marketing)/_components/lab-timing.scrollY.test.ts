/**
 * scrollY gate proof — pure samples, no DOM.
 * Run: node --experimental-strip-types src/app/(marketing)/_components/lab-timing.scrollY.test.ts
 *
 * Asserts: while lines draw, composition Y is hard-pinned (0px) and unstick
 * stays 0 until max line progress = 1 + UNSTICK_BUFFER.
 */
import {
  compositionYAt,
  isCompositionPinned,
  LINE_SCROLL,
  LINES_COMPLETE_AT,
  minLineProgressAt,
  SETTLE_AT,
  UNSTICK_BUFFER,
  UNSTICK_START,
  unstickProgressAt,
} from "./lab-timing.ts";

const START_OFFSET_VH = 22;
const START_OFFSET_PX = 150;

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(msg);
}

function nearly(a: number, b: number, eps = 1e-9) {
  return Math.abs(a - b) <= eps;
}

// --- Constants wired correctly ---
assert(
  LINES_COMPLETE_AT === Math.max(...LINE_SCROLL.map((w) => w.end)),
  `LINES_COMPLETE_AT must equal max LINE_SCROLL end (got ${LINES_COMPLETE_AT})`
);
assert(
  nearly(UNSTICK_START, LINES_COMPLETE_AT + UNSTICK_BUFFER),
  `UNSTICK_START must be lines-complete + buffer`
);
for (const w of LINE_SCROLL) {
  assert(
    w.start > SETTLE_AT,
    `LINE_SCROLL start ${w.start} must be after SETTLE_AT ${SETTLE_AT}`
  );
}

// --- During line draw: NOTHING translates with scroll ---
const pinSamples = [
  SETTLE_AT,
  SETTLE_AT + 0.001,
  0.2,
  0.35,
  0.5,
  LINES_COMPLETE_AT - 0.01,
  LINES_COMPLETE_AT,
  LINES_COMPLETE_AT + UNSTICK_BUFFER / 2,
  UNSTICK_START,
];

const pinnedY = compositionYAt(SETTLE_AT, START_OFFSET_VH, START_OFFSET_PX);
assert(pinnedY === "0px", `settled compositionY must be literal 0px, got ${pinnedY}`);

for (const p of pinSamples) {
  assert(isCompositionPinned(p), `expected pinned at scrollYProgress=${p}`);
  const y = compositionYAt(p, START_OFFSET_VH, START_OFFSET_PX);
  assert(
    y === "0px",
    `composition must not translate during pin (p=${p}, y=${y})`
  );
  assert(
    unstickProgressAt(p) === 0,
    `unstick must stay 0 until after buffer (p=${p}, u=${unstickProgressAt(p)})`
  );
}

// Dense scan across the entire pin window — delta Y vs scroll must be zero.
const settled = compositionYAt(SETTLE_AT, START_OFFSET_VH, START_OFFSET_PX);
for (let i = 0; i <= 500; i++) {
  const p = SETTLE_AT + (i / 500) * (UNSTICK_START - SETTLE_AT);
  const y = compositionYAt(p, START_OFFSET_VH, START_OFFSET_PX);
  assert(
    y === settled,
    `scrollY scan: composition Y drifted at p=${p} (y=${y}, settled=${settled})`
  );
  assert(
    unstickProgressAt(p) === 0,
    `scrollY scan: unstick leaked at p=${p}`
  );
}

// --- Full draw (every arm at 1) only at/after LINES_COMPLETE_AT ---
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

// --- Unstick ONLY after max line progress = 1 + buffer ---
assert(
  unstickProgressAt(UNSTICK_START) === 0,
  "unstick still closed exactly at UNSTICK_START"
);
assert(
  unstickProgressAt(UNSTICK_START + 0.001) > 0,
  "unstick opens only after UNSTICK_START"
);
assert(
  !isCompositionPinned(UNSTICK_START + 0.001),
  "pin releases only after buffer"
);

// Pre-settle: composition still rising (not yet pinned).
assert(
  compositionYAt(0, START_OFFSET_VH, START_OFFSET_PX) !== "0px",
  "pre-settle composition starts offset"
);
assert(!isCompositionPinned(SETTLE_AT - 0.01), "not pinned before settle");

console.log(
  [
    "lab-timing.scrollY.test.ts PASS",
    `SETTLE_AT=${SETTLE_AT}`,
    `LINES_COMPLETE_AT=${LINES_COMPLETE_AT}`,
    `UNSTICK_START=${UNSTICK_START}`,
    `pin samples=${pinSamples.length}`,
    "dense scan=501",
  ].join(" | ")
);
