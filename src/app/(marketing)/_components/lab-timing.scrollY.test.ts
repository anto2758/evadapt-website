/**
 * scrollY gate proof — pure samples, no DOM.
 * Run: npm run test:scroll-gate
 *
 * Asserts the REAL sequence Anton requires:
 *   tiny settle → lines draw while pinned → buffer → slow unstick.
 * A gate that only freezes Y after a huge rise (old 22vh+150px) is a FAIL.
 */
import {
  COMPOSITION_DOWN_PX,
  compositionYAt,
  easeCenterSlow,
  easeUnstick,
  isCompositionPinned,
  LAB_SCROLL_VH,
  LINE_SCROLL,
  LINES_COMPLETE_AT,
  minLineProgressAt,
  ringLiftAt,
  ringLiftStart,
  scrollPhaseAt,
  SETTLE_AT,
  SETTLE_HUB_FRAC,
  SETTLE_RISE_PX,
  SETTLE_RISE_VH,
  TITLE_CARDS_EXTRA_UP_PX,
  UNSTICK_BUFFER,
  UNSTICK_END,
  UNSTICK_SPAN,
  UNSTICK_START,
  unstickProgressAt,
  centerSlowProgressAt,
  centerSlowYAt,
  INNER_FADE_START,
  innerFadeOpacityAt,
  MID_RING_FADE_END,
  MID_RING_FADE_START,
  MID_RING_LAG_POWER,
  MID_RING_SCROLL_DELAY,
  MID_RING_TRAVEL_FRAC,
  centerTravelVhAt,
  midRingFadeOpacityAt,
  midRingTrailFromUnstickT,
  midRingTrailProgressAt,
  midRingTrailYAt,
  midRingTravelVhAt,
  stemStretchAt,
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
  SETTLE_RISE_VH >= 3 && SETTLE_RISE_VH <= 6,
  `SETTLE_RISE_VH must be a tiny rise (3–6vh), got ${SETTLE_RISE_VH}`
);
assert(SETTLE_RISE_PX === 0, `SETTLE_RISE_PX must be 0, got ${SETTLE_RISE_PX}`);
assert(
  COMPOSITION_DOWN_PX >= 80 && COMPOSITION_DOWN_PX <= 110,
  `COMPOSITION_DOWN_PX must be ~95px (circles up 40 from 135), got ${COMPOSITION_DOWN_PX}`
);
assert(
  TITLE_CARDS_EXTRA_UP_PX === 60,
  `TITLE_CARDS_EXTRA_UP_PX must be 60 (title + mind-map chrome net up 100), got ${TITLE_CARDS_EXTRA_UP_PX}`
);
// Sticky hold must stay LOW — mid-screen 0.5 was the "already scrolled up" bug.
assert(
  SETTLE_HUB_FRAC >= 0.7 && SETTLE_HUB_FRAC <= 0.85,
  `SETTLE_HUB_FRAC must stay low (0.7–0.85), got ${SETTLE_HUB_FRAC}`
);
// Resting = tiny rise + 200px down; sticky hold = 200px down (same calc shape).
assert(
  compositionYAt(0) === `calc(${SETTLE_RISE_VH}vh + ${COMPOSITION_DOWN_PX}px)`,
  `mount/resting Y must include rise + down, got ${compositionYAt(0)}`
);
assert(
  compositionYAt(SETTLE_AT) === `calc(0vh + ${COMPOSITION_DOWN_PX}px)`,
  `sticky hold must keep COMPOSITION_DOWN_PX, got ${compositionYAt(SETTLE_AT)}`
);
assert(
  compositionYAt(0) !== compositionYAt(SETTLE_AT),
  "resting layout must differ from settled sticky hold"
);
// Always calc() shaped — bare `0px` vs calc() was the reverse-scroll snap.
assert(
  compositionYAt(SETTLE_AT).startsWith("calc(") &&
    compositionYAt(0).startsWith("calc("),
  "Y must stay calc() shaped in both directions"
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
assert(
  pinnedY === `calc(0vh + ${COMPOSITION_DOWN_PX}px)`,
  `settled compositionY must hold COMPOSITION_DOWN_PX, got ${pinnedY}`
);

// Micro-rise at p=0 sits on top of the permanent down shift.
const startY = compositionYAt(0);
assert(
  startY.includes(`${SETTLE_RISE_VH}vh`) &&
    startY.includes(`${COMPOSITION_DOWN_PX}px`),
  `p=0 must include rise + down, got ${startY}`
);

for (const p of pinSamples) {
  assert(isCompositionPinned(p), `expected pinned at scrollYProgress=${p}`);
  assert(
    compositionYAt(p) === pinnedY,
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
    compositionYAt(p) === pinnedY,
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

// Smoothstep unstick — weight at gate (slower than linear early), soft end.
assert(easeUnstick(0.15) < 0.15, "unstick must ease-in (weight at release)");
assert(nearly(easeUnstick(0.5), 0.5), "unstick smoothstep mid is 0.5");
assert(nearly(easeUnstick(1), 1), "unstick ease reaches 1");
assert(
  easeUnstick(0.2) - easeUnstick(0.1) < easeUnstick(0.6) - easeUnstick(0.5),
  "unstick must accelerate through the middle (not snap at gate)"
);
// ≈1 viewport exit span, then freeze (springs settle to frozen target).
assert(
  nearly(UNSTICK_SPAN, 100 / LAB_SCROLL_VH),
  `UNSTICK_SPAN must be ~1 viewport of runway, got ${UNSTICK_SPAN}`
);
assert(
  nearly(UNSTICK_END, UNSTICK_START + UNSTICK_SPAN),
  "UNSTICK_END = START + SPAN"
);
assert(nearly(unstickProgressAt(UNSTICK_END), 1), "exit complete at UNSTICK_END");
assert(
  nearly(unstickProgressAt(UNSTICK_END + 0.05), 1),
  "deep scroll must freeze unstick at 1 (no further remap)"
);
assert(
  nearly(unstickProgressAt(0.99), 1),
  "far deep scroll still frozen at 1"
);
// Mid-span smoothstep is still 0.5 (symmetric).
const midExit = UNSTICK_START + UNSTICK_SPAN * 0.5;
assert(
  nearly(unstickProgressAt(midExit), 0.5),
  `mid-span unstick must be 0.5, got ${unstickProgressAt(midExit)}`
);
// Early unstick is behind linear (weighted release).
const earlyExit = UNSTICK_START + UNSTICK_SPAN * 0.15;
assert(
  unstickProgressAt(earlyExit) < 0.15,
  `early unstick must lag linear, got ${unstickProgressAt(earlyExit)}`
);
// Centre disc alone eases out (slows toward mid).
assert(
  easeCenterSlow(0.5) > 0.5,
  "centre slow must lead linear at mid (ease-out)"
);
// Ease-out: late increments smaller than early ones.
assert(
  easeCenterSlow(0.9) - easeCenterSlow(0.8) <
    easeCenterSlow(0.2) - easeCenterSlow(0.1),
  "centre slow must decelerate toward the end"
);
// Centre mid-phase finishes with the exit window, then holds (no deep remap).
assert(
  nearly(centerSlowProgressAt(UNSTICK_END), 1),
  "centre slow completes by UNSTICK_END"
);
assert(
  centerSlowYAt(UNSTICK_END) === centerSlowYAt(0.99),
  "centre Y must freeze after mid-phase through deep scroll"
);

// Stem stretch ease-in t^1.6 — lags linear, faster than t².
assert(nearly(stemStretchAt(0), 0), "stem stretch starts at 0");
assert(nearly(stemStretchAt(1), 1), "stem stretch reaches 1");
assert(
  stemStretchAt(0.5) < 0.5,
  `stem stretch must lag linear at mid, got ${stemStretchAt(0.5)}`
);
assert(
  stemStretchAt(0.5) > 0.25,
  `stem stretch must be faster than t² at mid, got ${stemStretchAt(0.5)}`
);
assert(
  stemStretchAt(0.5) < Math.pow(0.5, 1.5),
  "stem stretch t^1.6 must lag prior t^1.5 at mid"
);
assert(
  stemStretchAt(0.5) < stemStretchAt(0.75),
  "stem stretch must keep rising"
);

// Mid rings (indices 1–2): same easeCenterSlow + travel as centre, continuous lag.
assert(
  MID_RING_LAG_POWER > 1 && MID_RING_LAG_POWER <= 2.2,
  `MID_RING_LAG_POWER must trail (>1), got ${MID_RING_LAG_POWER}`
);
assert(
  nearly(MID_RING_SCROLL_DELAY, 0),
  "hard park delay must be 0 — mid rises with centre from the gate"
);
assert(
  nearly(MID_RING_TRAVEL_FRAC, 1),
  `MID_RING_TRAVEL_FRAC must match centre travel, got ${MID_RING_TRAVEL_FRAC}`
);
assert(
  nearly(midRingTrailFromUnstickT(0), 0),
  "mid at rest at gate"
);
assert(
  nearly(midRingTrailFromUnstickT(1), 1),
  "mid reaches full mid-stick by end of unstick t"
);
// Same ease family: easeCenterSlow(t^lag) — rises immediately, trails centre.
{
  const earlyT = 0.12;
  const midEarly = midRingTrailFromUnstickT(earlyT);
  const centerEarly = easeCenterSlow(earlyT);
  assert(midEarly > 0, "mid must rise early (not park while centre rises)");
  assert(
    midEarly < centerEarly,
    `mid must trail centre early (mid=${midEarly} centre=${centerEarly})`
  );
  assert(
    nearly(midEarly, easeCenterSlow(Math.pow(earlyT, MID_RING_LAG_POWER))),
    "mid must be easeCenterSlow(t^LAG_POWER)"
  );
}
{
  const midT = 0.5;
  assert(
    nearly(
      midRingTrailFromUnstickT(midT),
      easeCenterSlow(Math.pow(midT, MID_RING_LAG_POWER))
    ),
    "mid reuses easeCenterSlow after power remap"
  );
}
assert(
  nearly(midRingTrailProgressAt(UNSTICK_START), 0),
  "mid rings at rest at unstick gate"
);
assert(
  midRingTrailProgressAt(midExit) < centerSlowProgressAt(midExit),
  "mid rings must lag centre-slow at mid exit"
);
assert(
  midRingTrailProgressAt(midExit) > 0,
  "mid rings must already be rising at mid exit (not parked)"
);
assert(
  nearly(midRingTrailProgressAt(UNSTICK_END), 1),
  "mid rings reach trail end by UNSTICK_END"
);
assert(
  midRingTrailYAt(UNSTICK_END) === midRingTrailYAt(0.99),
  "mid-ring Y freezes after mid-phase"
);
// Absolute travel: mid behind centre while moving (same end travel).
for (let i = 1; i < 200; i++) {
  const p = UNSTICK_START + (i / 200) * UNSTICK_SPAN;
  const midVh = midRingTravelVhAt(p);
  const centerVh = centerTravelVhAt(p);
  assert(
    midVh <= centerVh + 1e-9,
    `mid must trail centre (mid=${midVh}vh centre=${centerVh}vh at p=${p})`
  );
  if (midVh > 1e-9 && midRingFadeOpacityAt(p) > 0.05 && p < UNSTICK_END - 1e-6) {
    assert(
      midVh < centerVh,
      `visible mid must be strictly behind centre at p=${p}`
    );
  }
}
assert(
  nearly(midRingTravelVhAt(UNSTICK_END), centerTravelVhAt(UNSTICK_END)),
  "mid end travel matches centre (same sticky-toward-mid)"
);
// Early unstick scroll: centre rising AND mid rising (no sit-still mid).
{
  const earlyP = UNSTICK_START + 0.08 * UNSTICK_SPAN;
  assert(
    centerTravelVhAt(earlyP) > 0.5,
    "centre must have started rising early after gate"
  );
  assert(
    midRingTravelVhAt(earlyP) > 0.15,
    `mid must rise with centre early, got ${midRingTravelVhAt(earlyP)}vh`
  );
  assert(
    midRingTravelVhAt(earlyP) < centerTravelVhAt(earlyP),
    "early mid must still trail centre"
  );
}
assert(
  nearly(midRingFadeOpacityAt(UNSTICK_START), 1),
  "mid rings fully visible at gate"
);
assert(
  midRingFadeOpacityAt(UNSTICK_END) === 0,
  "mid rings fully faded by end of mid-phase"
);
{
  // Partial fade while trailing.
  let pTrail = UNSTICK_START;
  for (let i = 0; i <= 200; i++) {
    const p = UNSTICK_START + (i / 200) * UNSTICK_SPAN;
    const t = midRingTrailProgressAt(p);
    if (t > MID_RING_FADE_START && t < MID_RING_FADE_END) {
      pTrail = p;
      break;
    }
  }
  const op = midRingFadeOpacityAt(pTrail);
  assert(
    op < 1 && op > 0,
    `mid-ring fade must be partial while trailing, got ${op} at p=${pTrail}`
  );
  assert(
    midRingTravelVhAt(pTrail) < centerTravelVhAt(pTrail),
    "fade sample must still be trailing centre"
  );
}

// Inner disc fade starts ~mid-screen (centre-slow progress).
assert(
  INNER_FADE_START >= 0.45 && INNER_FADE_START <= 0.7,
  `INNER_FADE_START must be mid-ish, got ${INNER_FADE_START}`
);
assert(
  nearly(innerFadeOpacityAt(UNSTICK_START), 1),
  "inner fade stays 1 until centre moves"
);
// Before fade: centre progress just under INNER_FADE_START.
{
  let pFade = UNSTICK_START;
  for (let i = 0; i <= 200; i++) {
    const p = UNSTICK_START + (i / 200) * UNSTICK_SPAN;
    if (centerSlowProgressAt(p) >= INNER_FADE_START) {
      pFade = p;
      break;
    }
  }
  assert(
    nearly(innerFadeOpacityAt(pFade - 0.0005), 1) ||
      innerFadeOpacityAt(pFade - 0.0005) > 0.99,
    "opacity holds 1 until INNER_FADE_START"
  );
  assert(
    innerFadeOpacityAt(UNSTICK_END) === 0,
    "inner disc fully faded by end of mid-phase"
  );
  assert(
    innerFadeOpacityAt((pFade + UNSTICK_END) / 2) < 1 &&
      innerFadeOpacityAt((pFade + UNSTICK_END) / 2) > 0,
    "mid-fade is partial"
  );
}

// Pre-settle: composition still rising (not yet pinned).
assert(compositionYAt(0) !== "0px", "pre-settle composition starts offset");
assert(!isCompositionPinned(SETTLE_AT - 0.01), "not pinned before settle");

// Ring lifts (cards + centre discs via hubLockY) must not snap across SETTLE_AT.
// Old starts 0.01+index*0.02 put rings 2–3 AFTER SETTLE_AT → 0→full jump.
for (let index = 0; index < 4; index++) {
  assert(
    ringLiftStart(index) < SETTLE_AT,
    `ring ${index} start ${ringLiftStart(index)} must be < SETTLE_AT ${SETTLE_AT}`
  );
  const held = ringLiftAt(SETTLE_AT, index);
  assert(
    nearly(ringLiftAt(SETTLE_AT + 0.001, index), held),
    `ring ${index} must hold across SETTLE_AT (got ${ringLiftAt(SETTLE_AT + 0.001, index)} vs ${held})`
  );
  // Dense settle-window scan — no single-step jump larger than continuous rise.
  let prev = ringLiftAt(0, index);
  for (let i = 1; i <= 200; i++) {
    const p = (i / 200) * SETTLE_AT;
    const y = ringLiftAt(p, index);
    const dy = Math.abs(y - prev);
    assert(
      dy < 1.5,
      `ring ${index} jump ${dy}px at p=${p} (prev=${prev}, y=${y})`
    );
    prev = y;
  }
  // Past SETTLE_AT through the pin window — flat.
  for (let i = 0; i <= 100; i++) {
    const p = SETTLE_AT + (i / 100) * (UNSTICK_START - SETTLE_AT);
    assert(
      nearly(ringLiftAt(p, index), held),
      `ring ${index} drifted during pin at p=${p}`
    );
  }
}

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
    "ring-lift continuous",
  ].join(" | ")
);
