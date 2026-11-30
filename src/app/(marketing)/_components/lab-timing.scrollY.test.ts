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
  UNSTICK_VH,
  unstickProgressAt,
  centerSlowProgressAt,
  centerSlowYAt,
  INNER_FADE_START,
  innerFadeOpacityAt,
  MID_RING_FADE_END,
  MID_RING_FADE_START,
  MID_RING_FRAC_NEAR_CENTRE,
  MID_RING_FRAC_NEAR_OUTER,
  MID_RING_FRAC_UNDERBELLY,
  OUTER_EXIT_VH,
  centerTravelVhAt,
  midRingBetweenVhAt,
  midRingBetweenYAt,
  midRingFadeOpacityAt,
  outerExitVhAt,
  stemStretchAt,
  stemUnstickSvg,
  stemUnstickSvgFromMapPx,
  STEM_RELATIVE_EXIT_VH,
  HUB_EXPAND_START,
  HUB_EXPAND_END,
  HUB_EXPAND_SPAN,
  HUB_EXPAND_SCALE,
  HUB_EXPAND_WHITE_COLLAPSED,
  HUB_EXPAND_DARK,
  HUB_EXPAND_PAD,
  HUB_EXPAND_STEM_FADE_START,
  HUB_EXPAND_STEM_FADE_END,
  HUB_EXPAND_FIRST_OPEN_END,
  HUB_EXPAND_FLIP_DWELL,
  HUB_EXPAND_SIDE_FLIP_AT,
  HUB_EXIT_END,
  HUB_EXIT_SPAN,
  HUB_EXIT_START,
  HUB_EXIT_VH,
  hubExpandExitProgressAt,
  hubExpandPlateSideForCard,
  hubExpandProgressAt,
  hubExpandPoseAt,
  hubExpandStemOpacityAt,
  PRE_EXPAND_START,
  PRE_EXPAND_END,
  PRE_EXPAND_SPAN,
  PRE_EXPAND_VH,
  PRE_EXPAND_LEFT_END,
  PRE_EXPAND_LEFT_REVEAL_END,
  PRE_EXPAND_LEFT_HOLD_END,
  PRE_EXPAND_LEFT_UNSTICK_END,
  PRE_EXPAND_RIGHT_START,
  PRE_EXPAND_RIGHT_END,
  PRE_EXPAND_RIGHT_REVEAL_START,
  PRE_EXPAND_RIGHT_REVEAL_END,
  PRE_EXPAND_RIGHT_HOLD_END,
  PRE_EXPAND_RIGHT_UNSTICK_END,
  PRE_EXPAND_UNSTICK_VH,
  PRE_EXPAND_LEFT_COPY,
  PRE_EXPAND_RIGHT_COPY,
  preExpandProgressAt,
  preExpandLeftProgressAt,
  preExpandRightProgressAt,
  preExpandLeftPoseAt,
  preExpandRightPoseAt,
  preExpandCopyOpacityAt,
  CENTER_TRAVEL_VH,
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
  LAB_SCROLL_VH >= 1900,
  `runway must fit unstick + ~${PRE_EXPAND_VH}vh pre-expand + expand + exit (got ${LAB_SCROLL_VH})`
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
  SETTLE_AT * LAB_SCROLL_VH <= 80,
  `settle must complete within ~80vh of scroll on the long runway, got ${SETTLE_AT * LAB_SCROLL_VH}vh`
);
assert(
  LINE_SCROLL[0]!.start * LAB_SCROLL_VH <= 100,
  `first line must start within ~100vh of scroll on the long runway, got ${LINE_SCROLL[0]!.start * LAB_SCROLL_VH}vh`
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

// Soft post-connect buffer — long dead zone after lines felt stuck.
assert(
  UNSTICK_BUFFER <= 0.03,
  `post-connect buffer must stay short (≤0.03), got ${UNSTICK_BUFFER}`
);
assert(
  UNSTICK_BUFFER * LAB_SCROLL_VH <= 54,
  `post-connect buffer must be ≤~54vh, got ${UNSTICK_BUFFER * LAB_SCROLL_VH}vh`
);

// Ease-in-out cubic unstick — heavier gate weight than smoothstep, soft end.
assert(easeUnstick(0.15) < 0.15, "unstick must ease-in (weight at release)");
assert(
  easeUnstick(0.15) < 0.15 * 0.15 * (3 - 2 * 0.15),
  "cubic ease-in must lag smoothstep early (softer accel)"
);
assert(nearly(easeUnstick(0.5), 0.5), "unstick cubic mid is 0.5");
assert(nearly(easeUnstick(1), 1), "unstick ease reaches 1");
assert(
  easeUnstick(0.2) - easeUnstick(0.1) < easeUnstick(0.6) - easeUnstick(0.5),
  "unstick must accelerate through the middle (not snap at gate)"
);
// ~1.6 viewport exit span — slower than 1:1, then freeze.
assert(
  nearly(UNSTICK_VH, 160),
  `UNSTICK_VH must be ~160 (slower leave), got ${UNSTICK_VH}`
);
assert(
  nearly(UNSTICK_SPAN, UNSTICK_VH / LAB_SCROLL_VH),
  `UNSTICK_SPAN must match UNSTICK_VH / runway, got ${UNSTICK_SPAN}`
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
// Mid-span cubic is still 0.5 (symmetric).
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
// Early cubic lag must be clearly softer than old smoothstep at same t.
assert(
  unstickProgressAt(earlyExit) < 0.06,
  `early unstick must lag hard (cubic), got ${unstickProgressAt(earlyExit)}`
);
// Centre shares unstick ease — no ease-out race at the gate (EW-78).
assert(
  nearly(easeCenterSlow(0.15), easeUnstick(0.15)),
  "easeCenterSlow must alias easeUnstick (shared handoff)"
);
assert(
  easeCenterSlow(0.15) < 0.15,
  "centre must ease-in at release (weight at gate, not lead)"
);
// Shared progress identity across the exit span.
for (let i = 0; i <= 100; i++) {
  const p = UNSTICK_START + (i / 100) * UNSTICK_SPAN;
  assert(
    nearly(centerSlowProgressAt(p), unstickProgressAt(p)),
    `centre progress must equal unstick at p=${p}`
  );
}
// Early gate: centre absolute travel stays behind chrome (same progress × smaller VH).
{
  const earlyP = UNSTICK_START + 0.15 * UNSTICK_SPAN;
  const outer = outerExitVhAt(earlyP);
  const centre = centerTravelVhAt(earlyP);
  assert(
    centre < outer,
    `centre must not jump ahead of chrome at gate (centre=${centre} outer=${outer})`
  );
  assert(
    nearly(centerSlowProgressAt(earlyP), unstickProgressAt(earlyP)),
    "early centre/outer must share progress (no hitch lead)"
  );
}
// Centre mid-phase finishes with the exit window, then holds (no deep remap).
assert(
  nearly(centerSlowProgressAt(UNSTICK_END), 1),
  "centre slow completes by UNSTICK_END"
);
assert(
  centerSlowYAt(UNSTICK_END) === centerSlowYAt(0.99),
  "centre Y must freeze after mid-phase through deep scroll"
);

// Stem stretch is 1:1 with unstick — no power-curve lag / catch-up overshoot.
assert(nearly(stemStretchAt(0), 0), "stem stretch starts at 0");
assert(nearly(stemStretchAt(1), 1), "stem stretch reaches 1");
assert(
  nearly(stemStretchAt(0.5), 0.5),
  `stem stretch must match unstick mid, got ${stemStretchAt(0.5)}`
);
assert(
  nearly(stemStretchAt(0.75), 0.75),
  `stem stretch must match unstick 0.75, got ${stemStretchAt(0.75)}`
);
assert(
  nearly(STEM_RELATIVE_EXIT_VH, OUTER_EXIT_VH - CENTER_TRAVEL_VH),
  `relative stem exit must be outer−centre (${STEM_RELATIVE_EXIT_VH})`
);
assert(
  STEM_RELATIVE_EXIT_VH < OUTER_EXIT_VH,
  "stem must not stretch the full chrome −100vh (overshoot)"
);
assert(
  nearly(stemUnstickSvg(56.64, 490), (STEM_RELATIVE_EXIT_VH / 56.64) * 490),
  "stemUnstickSvg must convert relative vh to SVG units"
);
// Px-cap case: map shorter in vh than the 56.64dvh constant → larger SVG stretch.
assert(
  stemUnstickSvgFromMapPx(507.4, 1200, 490) >
    stemUnstickSvg(56.64, 490),
  "measured px-cap stretch must exceed fixed-dvh fallback (avoids tip short of hub)"
);
assert(
  nearly(
    stemUnstickSvgFromMapPx(507.4, 900, 490),
    stemUnstickSvg((507.4 / 900) * 100, 490)
  ),
  "fromMapPx must equal vh form of the same geometry"
);

// Mid rings (indices 1–2): always between outer exit and sticky centre.
assert(
  nearly(OUTER_EXIT_VH, 100),
  `OUTER_EXIT_VH must match chrome unstick (−100vh), got ${OUTER_EXIT_VH}`
);
assert(
  nearly(MID_RING_FRAC_NEAR_OUTER, 1 / 3),
  `near-outer mid frac must be 1/3, got ${MID_RING_FRAC_NEAR_OUTER}`
);
assert(
  nearly(MID_RING_FRAC_NEAR_CENTRE, 2 / 3),
  `near-centre mid frac must be 2/3, got ${MID_RING_FRAC_NEAR_CENTRE}`
);
assert(
  nearly(MID_RING_FRAC_UNDERBELLY, 1 / 2),
  `underbelly frac must be 1/2, got ${MID_RING_FRAC_UNDERBELLY}`
);
assert(
  MID_RING_FRAC_NEAR_OUTER < MID_RING_FRAC_UNDERBELLY &&
    MID_RING_FRAC_UNDERBELLY < MID_RING_FRAC_NEAR_CENTRE,
  "natural fracs must order outer → underbelly → centre"
);
assert(
  nearly(midRingBetweenVhAt(UNSTICK_START, MID_RING_FRAC_NEAR_OUTER), 0),
  "mid rings at rest at unstick gate"
);
assert(
  nearly(midRingBetweenVhAt(UNSTICK_START, MID_RING_FRAC_NEAR_CENTRE), 0),
  "near-centre mid at rest at gate"
);
// Endpoints of the lerp.
assert(
  nearly(midRingBetweenVhAt(midExit, 0), outerExitVhAt(midExit)),
  "frac 0 must equal outermost"
);
assert(
  nearly(midRingBetweenVhAt(midExit, 1), centerTravelVhAt(midExit)),
  "frac 1 must equal sticky centre"
);
assert(
  midRingBetweenYAt(UNSTICK_END, MID_RING_FRAC_NEAR_OUTER) ===
    midRingBetweenYAt(0.99, MID_RING_FRAC_NEAR_OUTER),
  "mid-ring Y freezes after mid-phase"
);
// Always between outer and centre while both are moving apart.
for (let i = 1; i < 200; i++) {
  const p = UNSTICK_START + (i / 200) * UNSTICK_SPAN;
  const outer = outerExitVhAt(p);
  const centre = centerTravelVhAt(p);
  const mid1 = midRingBetweenVhAt(p, MID_RING_FRAC_NEAR_OUTER);
  const mid2 = midRingBetweenVhAt(p, MID_RING_FRAC_NEAR_CENTRE);
  const midHalf = midRingBetweenVhAt(p, MID_RING_FRAC_UNDERBELLY);
  const lo = Math.min(outer, centre);
  const hi = Math.max(outer, centre);
  assert(
    mid1 >= lo - 1e-9 && mid1 <= hi + 1e-9,
    `mid-1 must sit between outer/centre (mid1=${mid1} outer=${outer} centre=${centre} at p=${p})`
  );
  assert(
    mid2 >= lo - 1e-9 && mid2 <= hi + 1e-9,
    `mid-2 must sit between outer/centre (mid2=${mid2} outer=${outer} centre=${centre} at p=${p})`
  );
  assert(
    midHalf >= lo - 1e-9 && midHalf <= hi + 1e-9,
    `underbelly must sit between outer/centre at p=${p}`
  );
  if (Math.abs(outer - centre) > 1e-6 && p < UNSTICK_END - 1e-6) {
    assert(
      mid1 !== outer && mid1 !== centre,
      `mid-1 must be strictly between at p=${p}`
    );
    assert(
      mid2 !== outer && mid2 !== centre,
      `mid-2 must be strictly between at p=${p}`
    );
    assert(
      Math.abs(mid1 - outer) < Math.abs(mid2 - outer),
      `mid-1 (1/3) must be closer to outer than mid-2 at p=${p}`
    );
    assert(
      Math.abs(mid2 - centre) < Math.abs(mid1 - centre),
      `mid-2 (2/3) must be closer to centre than mid-1 at p=${p}`
    );
  }
  assert(
    nearly(mid1, outer + MID_RING_FRAC_NEAR_OUTER * (centre - outer)),
    `mid-1 must be exact lerp at p=${p}`
  );
  assert(
    nearly(mid2, outer + MID_RING_FRAC_NEAR_CENTRE * (centre - outer)),
    `mid-2 must be exact lerp at p=${p}`
  );
}
// Early unstick: shared progress; centre travel < outer; mids strictly between.
{
  const earlyP = UNSTICK_START + 0.08 * UNSTICK_SPAN;
  const outer = outerExitVhAt(earlyP);
  const centre = centerTravelVhAt(earlyP);
  const mid1 = midRingBetweenVhAt(earlyP, MID_RING_FRAC_NEAR_OUTER);
  const mid2 = midRingBetweenVhAt(earlyP, MID_RING_FRAC_NEAR_CENTRE);
  assert(outer > 0.2, `outer must have started leaving early, got ${outer}`);
  assert(centre > 0, `centre must have started rising early, got ${centre}`);
  assert(
    centre < outer,
    `shared handoff: centre travel behind chrome (centre=${centre} outer=${outer})`
  );
  assert(
    mid1 > Math.min(outer, centre) && mid1 < Math.max(outer, centre),
    `early mid-1 must sit between (mid1=${mid1} outer=${outer} centre=${centre})`
  );
  assert(
    mid2 > Math.min(outer, centre) && mid2 < Math.max(outer, centre),
    `early mid-2 must sit between (mid2=${mid2} outer=${outer} centre=${centre})`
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
  // Partial fade while leaving (unstick-driven).
  let pTrail = UNSTICK_START;
  for (let i = 0; i <= 200; i++) {
    const p = UNSTICK_START + (i / 200) * UNSTICK_SPAN;
    const t = unstickProgressAt(p);
    if (t > MID_RING_FADE_START && t < MID_RING_FADE_END) {
      pTrail = p;
      break;
    }
  }
  const op = midRingFadeOpacityAt(pTrail);
  assert(
    op < 1 && op > 0,
    `mid-ring fade must be partial while leaving, got ${op} at p=${pTrail}`
  );
  const outer = outerExitVhAt(pTrail);
  const centre = centerTravelVhAt(pTrail);
  const mid1 = midRingBetweenVhAt(pTrail, MID_RING_FRAC_NEAR_OUTER);
  assert(
    mid1 >= Math.min(outer, centre) - 1e-9 &&
      mid1 <= Math.max(outer, centre) + 1e-9,
    "fade sample mid must still sit between outer and centre"
  );
}

// Inner disc fade = mid/outer fade (same unstick window + smoothstep).
assert(
  INNER_FADE_START === MID_RING_FADE_START,
  `INNER_FADE_START must equal MID_RING_FADE_START, got ${INNER_FADE_START}`
);
assert(
  nearly(innerFadeOpacityAt(UNSTICK_START), 1),
  "inner fade stays 1 at gate"
);
assert(
  innerFadeOpacityAt(UNSTICK_END) === 0,
  "inner disc fully faded by end of mid-phase"
);
{
  // Dense unstick samples — inner opacity must match mid exactly.
  for (let i = 0; i <= 40; i++) {
    const p = UNSTICK_START + (i / 40) * UNSTICK_SPAN;
    const inner = innerFadeOpacityAt(p);
    const mid = midRingFadeOpacityAt(p);
    assert(
      nearly(inner, mid),
      `inner≠mid fade at p=${p}: inner=${inner} mid=${mid}`
    );
  }
  // Partial fade while leaving (same window as mid rings).
  let pTrail = UNSTICK_START;
  for (let i = 0; i <= 200; i++) {
    const p = UNSTICK_START + (i / 200) * UNSTICK_SPAN;
    const t = unstickProgressAt(p);
    if (t > MID_RING_FADE_START && t < MID_RING_FADE_END) {
      pTrail = p;
      break;
    }
  }
  const op = innerFadeOpacityAt(pTrail);
  assert(
    op < 1 && op > 0,
    `inner fade must be partial while leaving, got ${op} at p=${pTrail}`
  );
  assert(
    nearly(op, midRingFadeOpacityAt(pTrail)),
    "inner partial fade must match mid at same p"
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

// --- Pre-expand stem copy gate (after unstick, before hub expand) ---
assert(
  nearly(PRE_EXPAND_START, UNSTICK_END),
  "pre-expand starts when unstick freezes"
);
assert(
  PRE_EXPAND_VH >= 300,
  `pre-expand sticky distance must cover L+R sticky→unstick (~340vh), got ${PRE_EXPAND_VH}`
);
assert(
  nearly(PRE_EXPAND_SPAN, PRE_EXPAND_VH / LAB_SCROLL_VH),
  "pre-expand span matches vh / runway"
);
assert(
  nearly(HUB_EXPAND_START, PRE_EXPAND_END),
  "hub expand is hard-gated on pre-expand end"
);
assert(
  PRE_EXPAND_LEFT_UNSTICK_END <= PRE_EXPAND_RIGHT_REVEAL_START,
  "right appears only after left has scrolled away"
);
assert(
  PRE_EXPAND_LEFT_REVEAL_END < PRE_EXPAND_LEFT_HOLD_END &&
    PRE_EXPAND_LEFT_HOLD_END < PRE_EXPAND_LEFT_UNSTICK_END,
  "left: reveal → hold → unstick"
);
assert(
  PRE_EXPAND_RIGHT_REVEAL_START < PRE_EXPAND_RIGHT_HOLD_END &&
    PRE_EXPAND_RIGHT_HOLD_END < PRE_EXPAND_RIGHT_UNSTICK_END,
  "right: reveal → hold → unstick"
);
assert(
  PRE_EXPAND_RIGHT_END < 1,
  "right line finishes before pre-expand settle beat"
);
assert(
  PRE_EXPAND_LEFT_COPY.split(/\s+/).length >= 12,
  "left copy longer than a short label"
);
assert(
  PRE_EXPAND_RIGHT_COPY.split(/\s+/).length >= 12,
  "right copy longer than a short label"
);
assert(
  /yield|batch|drift/i.test(PRE_EXPAND_LEFT_COPY),
  "left copy covers yield / batches / drift"
);
assert(
  /control|recover/i.test(PRE_EXPAND_RIGHT_COPY),
  "right copy covers control / recovery"
);
assert(
  preExpandProgressAt(UNSTICK_END) === 0,
  "pre-expand progress 0 at unstick end"
);
assert(
  preExpandProgressAt(PRE_EXPAND_END) === 1,
  "pre-expand progress 1 at end"
);
assert(
  preExpandLeftProgressAt(PRE_EXPAND_START) === 0,
  "left words start at 0"
);
{
  const midHold = PRE_EXPAND_START + 0.2 * PRE_EXPAND_SPAN;
  const leftHold = preExpandLeftPoseAt(midHold);
  assert(leftHold.wordProgress === 1, "left words full during sticky hold");
  assert(leftHold.opacity === 1 && leftHold.yVh === 0, "left sticky mid hold");
  assert(
    preExpandRightPoseAt(midHold).opacity === 0,
    "right still hidden while left is sticky"
  );
}
{
  const leftGoneAt =
    PRE_EXPAND_START + PRE_EXPAND_LEFT_UNSTICK_END * PRE_EXPAND_SPAN;
  const leftGone = preExpandLeftPoseAt(leftGoneAt);
  assert(leftGone.opacity === 0, "left opacity 0 after unstick");
  assert(
    nearly(leftGone.yVh, -PRE_EXPAND_UNSTICK_VH, 1e-9),
    "left traveled full unstick vh"
  );
  assert(
    preExpandRightProgressAt(leftGoneAt) === 0,
    "right words still 0 when left just finished leaving"
  );
}
{
  const rightHold =
    PRE_EXPAND_START +
    ((PRE_EXPAND_RIGHT_REVEAL_END + PRE_EXPAND_RIGHT_HOLD_END) / 2) *
      PRE_EXPAND_SPAN;
  const right = preExpandRightPoseAt(rightHold);
  assert(right.wordProgress === 1, "right words full during sticky hold");
  assert(right.opacity === 1 && right.yVh === 0, "right sticky mid hold");
  assert(
    preExpandLeftPoseAt(rightHold).opacity === 0,
    "left stays gone while right is sticky"
  );
}
assert(
  hubExpandProgressAt(
    PRE_EXPAND_START + PRE_EXPAND_RIGHT_UNSTICK_END * PRE_EXPAND_SPAN
  ) === 0,
  "expand still 0 until right finishes + settle"
);
assert(
  hubExpandProgressAt(PRE_EXPAND_END - 0.0001) === 0,
  "expand gated through entire pre-expand window"
);
assert(
  scrollPhaseAt((PRE_EXPAND_START + PRE_EXPAND_END) / 2) === "pre-expand",
  "mid pre-expand phase label"
);
assert(
  preExpandCopyOpacityAt((PRE_EXPAND_START + PRE_EXPAND_END) / 2) > 0.5,
  "stem copy shell visible mid pre-expand"
);
// Legacy aliases still point at the gate edges.
assert(PRE_EXPAND_LEFT_END === PRE_EXPAND_LEFT_UNSTICK_END, "left end alias");
assert(
  PRE_EXPAND_RIGHT_START === PRE_EXPAND_RIGHT_REVEAL_START,
  "right start alias"
);

// --- Hub expand card sequence (after pre-expand copy finishes) ---
assert(
  HUB_EXPAND_START > UNSTICK_END,
  "hub expand must start after unstick freezes"
);
assert(
  nearly(HUB_EXPAND_SCALE, 2.5),
  `HUB_EXPAND_SCALE must be 2.5, got ${HUB_EXPAND_SCALE}`
);
assert(
  nearly(HUB_EXPAND_DARK, 185 * HUB_EXPAND_SCALE),
  "dark tile is svg×scale"
);
assert(
  nearly(HUB_EXPAND_WHITE_COLLAPSED, HUB_EXPAND_DARK + 2 * HUB_EXPAND_PAD),
  "collapsed plate = dark + padding"
);
assert(
  nearly(HUB_EXPAND_SPAN, 520 / LAB_SCROLL_VH),
  "expand span is ~520vh of runway"
);
assert(
  nearly(HUB_EXIT_SPAN, HUB_EXIT_VH / LAB_SCROLL_VH),
  "exit span is HUB_EXIT_VH of runway"
);
assert(
  HUB_EXIT_VH >= 120,
  `exit runway long enough for continuous fade (got ${HUB_EXIT_VH})`
);
assert(
  nearly(HUB_EXIT_START, HUB_EXPAND_END),
  "exit starts the instant Calibration seats"
);
assert(
  hubExpandStemOpacityAt(HUB_EXPAND_START) === 1,
  "stem visible at expand start"
);
assert(
  hubExpandStemOpacityAt(
    HUB_EXPAND_START + HUB_EXPAND_STEM_FADE_START * HUB_EXPAND_SPAN
  ) === 1,
  "stem holds through first-card open"
);
assert(
  hubExpandStemOpacityAt(
    HUB_EXPAND_START + HUB_EXPAND_STEM_FADE_END * HUB_EXPAND_SPAN
  ) === 0,
  "stem gone after first card expanded"
);
assert(
  HUB_EXPAND_STEM_FADE_START >= HUB_EXPAND_FIRST_OPEN_END - 0.08 &&
    HUB_EXPAND_STEM_FADE_END > HUB_EXPAND_STEM_FADE_START &&
    HUB_EXPAND_STEM_FADE_END <= HUB_EXPAND_FIRST_OPEN_END + 0.08,
  "stem fade window sits around first-open end"
);
assert(
  HUB_EXPAND_END < HUB_EXIT_END && HUB_EXIT_END <= 1,
  `exit must fit after expand on runway (end=${HUB_EXIT_END})`
);
assert(
  (1 - HUB_EXIT_END) * LAB_SCROLL_VH >= 10,
  "invisible hold buffer before sticky release"
);
assert(hubExpandProgressAt(UNSTICK_END) === 0, "no expand during unstick");
assert(hubExpandProgressAt(HUB_EXPAND_START) === 0, "expand starts at 0");
assert(hubExpandProgressAt(HUB_EXPAND_END) === 1, "expand complete at end");
assert(hubExpandProgressAt(1) === 1, "deep freeze holds expand at 1");
assert(hubExpandExitProgressAt(HUB_EXPAND_END) === 0, "no exit until seated");
assert(hubExpandExitProgressAt(HUB_EXIT_END) === 1, "exit complete at end");
assert(hubExpandExitProgressAt(1) === 1, "deep freeze holds exit at 1");
assert(
  scrollPhaseAt((HUB_EXPAND_START + HUB_EXPAND_END) / 2) === "hub-expand",
  "mid expand phase label"
);
assert(
  scrollPhaseAt((HUB_EXIT_START + HUB_EXIT_END) / 2) === "hub-exit",
  "mid exit phase label"
);
assert(scrollPhaseAt(HUB_EXIT_END + 0.01) === "done", "after exit done");

{
  const rest = hubExpandPoseAt(0);
  assert(rest.visible === 0 && rest.morph === 0, "rest pose hidden");
  assert(rest.hubCircleOpacity === 1, "hub disc visible at rest");
  assert(rest.assemblyCenter === 0, "no assembly shift at rest");
  assert(rest.faceLight === 0, "face starts dark");

  const midMorph = hubExpandPoseAt(
    HUB_EXPAND_START + 0.09 * HUB_EXPAND_SPAN
  );
  assert(midMorph.morph > 0 && midMorph.morph < 1, "morph mid");
  assert(midMorph.hubCircleOpacity < 1, "hub disc fades during morph");
  // Plate text column must NOT already be open while square is still morphing.
  assert(
    midMorph.plateExpand < 0.35,
    "plate text expand lags morph (not pre-full-width)"
  );
  assert(midMorph.assemblyCenter === 0, "assembly still hub-centred mid-morph");

  // Mid first-open: grow + center share one interpolation.
  const midOpen = hubExpandPoseAt(
    HUB_EXPAND_START + 0.24 * HUB_EXPAND_SPAN
  );
  assert(midOpen.plateExpand > 0.15 && midOpen.plateExpand < 0.95, "mid open");
  assert(
    midOpen.assemblyCenter === 1,
    "assembly centering on for whole expand window (synced with grow)"
  );

  const firstOpen = hubExpandPoseAt(
    HUB_EXPAND_START + 0.37 * HUB_EXPAND_SPAN
  );
  assert(firstOpen.cardIndex === 0, "first card is privacy");
  assert(firstOpen.plateSide === 1, "first open to the right");
  assert(firstOpen.plateExpand > 0.9, "first plate fully open");
  assert(firstOpen.textOpacity > 0.9, "first text visible");
  assert(firstOpen.iconOpacity > 0.9, "first icon visible");
  assert(firstOpen.morph >= 1, "morph complete at first open");
  assert(firstOpen.assemblyCenter === 1, "assembly viewport-centred after first");
  assert(firstOpen.faceLight === 0, "card0 face stays dark");
  assert(
    (firstOpen.cardOpacities[0] ?? 0) > 0.9,
    "card0 opacity dominates at first open"
  );

  // Sample through cycles — visit cards 0..3 at settled ±1 seats.
  // Side flips once only: cards 0–1 at +1, cards 2–3 at −1.
  assert(HUB_EXPAND_SIDE_FLIP_AT === 2, "single side flip at card index 2");
  assert(hubExpandPlateSideForCard(0) === 1, "card0 side helper +1");
  assert(hubExpandPlateSideForCard(1) === 1, "card1 side helper +1");
  assert(hubExpandPlateSideForCard(2) === -1, "card2 side helper −1");
  assert(hubExpandPlateSideForCard(3) === -1, "card3 side helper −1");
  const seen = new Set<number>();
  const sides = new Map<number, number>();
  for (let i = 0; i <= 300; i++) {
    const p = HUB_EXPAND_START + (i / 300) * HUB_EXPAND_SPAN;
    const pose = hubExpandPoseAt(p);
    if (
      pose.plateExpand > 0.85 &&
      pose.textOpacity > 0.85 &&
      Math.abs(Math.abs(pose.plateSide) - 1) < 0.01
    ) {
      seen.add(pose.cardIndex);
      sides.set(pose.cardIndex, pose.plateSide);
    }
  }
  assert(seen.has(0) && seen.has(1) && seen.has(2) && seen.has(3), "all 4 cards");
  assert(nearly(sides.get(0) ?? 0, 1, 0.02), "card0 text on right");
  assert(nearly(sides.get(1) ?? 0, 1, 0.02), "card1 stays text on right");
  assert(nearly(sides.get(2) ?? 0, -1, 0.02), "card2 text on left after flip");
  assert(nearly(sides.get(3) ?? 0, -1, 0.02), "card3 stays text on left");

  // Plate stays full during cycles — no collapse / mid dip.
  {
    let minExpand = 1;
    for (let i = 0; i <= 200; i++) {
      const p =
        HUB_EXPAND_START +
        (HUB_EXPAND_FIRST_OPEN_END + (i / 200) * 0.25) * HUB_EXPAND_SPAN;
      const pose = hubExpandPoseAt(p);
      if (pose.morph >= 1 && pose.plateExpand < minExpand) {
        minExpand = pose.plateExpand;
      }
    }
    assert(
      minExpand > 0.99,
      `plate stays full across first cycle (min expand=${minExpand})`
    );
  }

  // Face light morphs continuously into a light card (no snap).
  let sawMidLight = false;
  for (let i = 0; i <= 80; i++) {
    const p =
      HUB_EXPAND_START +
      (HUB_EXPAND_FIRST_OPEN_END + (i / 80) * 0.22) * HUB_EXPAND_SPAN;
    const pose = hubExpandPoseAt(p);
    if (pose.faceLight > 0.15 && pose.faceLight < 0.9) {
      sawMidLight = true;
      break;
    }
  }
  assert(sawMidLight, "faceLight eases black→grey (no snap)");

  // After first open, assemblyCenter stays locked at 1.
  const late = hubExpandPoseAt(
    HUB_EXPAND_START + 0.7 * HUB_EXPAND_SPAN
  );
  assert(late.assemblyCenter === 1, "assembly stays centred through flips");

  // Same-side cycle (0→1): plateSide latched; content still crossfades.
  // Single L↔R flip (1→2): dwell + edge-slow slide + crossfade (no blank).
  {
    const TEXT_W = 395 * 2.5 - (185 * 2.5 + 2 * 7.5 * 2.5);
    function tileOff(pose: ReturnType<typeof hubExpandPoseAt>): number {
      return (
        (-(pose.plateSide * pose.plateExpand * TEXT_W) / 2) *
        pose.assemblyCenter
      );
    }

    const cycle = (1 - HUB_EXPAND_FIRST_OPEN_END) / 3;
    const sameSideStart =
      HUB_EXPAND_START + HUB_EXPAND_FIRST_OPEN_END * HUB_EXPAND_SPAN;
    const sameSideEnd = sameSideStart + cycle * HUB_EXPAND_SPAN;
    for (let i = 0; i <= 80; i++) {
      const p = sameSideStart + (i / 80) * (sameSideEnd - sameSideStart);
      const pose = hubExpandPoseAt(p);
      assert(pose.plateExpand === 1, "plate full during same-side cycle");
      assert(
        nearly(pose.plateSide, 1, 0.02),
        "card0→1 keeps plateSide +1 (no flip)"
      );
    }
    let minSameSideContent = 1;
    for (let i = 0; i <= 80; i++) {
      const p = sameSideStart + (i / 80) * (sameSideEnd - sameSideStart);
      const pose = hubExpandPoseAt(p);
      const sum = pose.cardOpacities.reduce((a, b) => a + b, 0);
      if (sum < minSameSideContent) minSameSideContent = sum;
    }
    assert(
      minSameSideContent > 0.95,
      `same-side crossfade never blanks (min sum=${minSameSideContent})`
    );

    // Only the 1→2 cycle moves the plate (second cycle after first open).
    const flipStart = sameSideEnd;
    const flipEnd = flipStart + cycle * HUB_EXPAND_SPAN;
    const samples: number[] = [];
    for (let i = 0; i <= 120; i++) {
      const p = flipStart + (i / 120) * (flipEnd - flipStart);
      const pose = hubExpandPoseAt(p);
      assert(pose.plateExpand === 1, "plate full during side switch");
      samples.push(tileOff(pose));
    }

    assert(
      HUB_EXPAND_FLIP_DWELL >= 0.3,
      `flip dwell meaningfully long (got ${HUB_EXPAND_FLIP_DWELL})`
    );
    // Hold through most of the dwell window (leave a little headroom for sample quantisation).
    const dwellEnd = Math.floor(120 * HUB_EXPAND_FLIP_DWELL * 0.9);
    for (let i = 1; i <= dwellEnd; i++) {
      assert(
        Math.abs(samples[i]! - samples[0]!) < 0.5,
        "dwell holds at previous L/R seat"
      );
    }

    let slideStart = -1;
    let slideEnd = -1;
    for (let i = 1; i < samples.length; i++) {
      const d = samples[i]! - samples[i - 1]!;
      if (d > 0.05) {
        if (slideStart < 0) slideStart = i - 1;
        slideEnd = i;
      }
    }
    assert(
      slideStart >= 0 && slideEnd > slideStart + 10,
      "side slide spans many samples"
    );
    const steps: number[] = [];
    for (let i = slideStart + 1; i <= slideEnd; i++) {
      steps.push(samples[i]! - samples[i - 1]!);
    }
    const mean = steps.reduce((a, b) => a + b, 0) / steps.length;
    assert(mean > 0, "tile moves continuously on the single side flip");
    for (const s of steps) {
      assert(s > 0, `no mid-dip reverse/zero (step=${s.toFixed(3)})`);
    }
    const n = steps.length;
    const third = Math.max(1, Math.floor(n / 3));
    const head = steps.slice(0, third).reduce((a, b) => a + b, 0) / third;
    const mid =
      steps.slice(third, n - third).reduce((a, b) => a + b, 0) /
      Math.max(1, n - 2 * third);
    const tail = steps.slice(n - third).reduce((a, b) => a + b, 0) / third;
    assert(
      head < mid && tail < mid,
      `edge momentum slows (head=${head.toFixed(3)} mid=${mid.toFixed(3)} tail=${tail.toFixed(3)})`
    );

    let sawMidSide = false;
    for (let i = 0; i <= 80; i++) {
      const p = flipStart + (i / 80) * (flipEnd - flipStart);
      const pose = hubExpandPoseAt(p);
      if (Math.abs(pose.plateSide) < 0.15) {
        sawMidSide = true;
        break;
      }
    }
    assert(sawMidSide, "plateSide passes through ~0 mid-slide (continuous)");

    let minContent = 1;
    for (let i = 0; i <= 80; i++) {
      const p = flipStart + (i / 80) * (flipEnd - flipStart);
      const pose = hubExpandPoseAt(p);
      const sum = pose.cardOpacities.reduce((a, b) => a + b, 0);
      if (sum < minContent) minContent = sum;
    }
    assert(
      minContent > 0.95,
      `icon/copy crossfade never blanks (min sum=${minContent})`
    );

    // After flip, card 2→3 stays on −1 (no second slide).
    const afterFlipStart = flipEnd;
    const afterFlipEnd = afterFlipStart + cycle * HUB_EXPAND_SPAN;
    for (let i = 0; i <= 80; i++) {
      const p = afterFlipStart + (i / 80) * (afterFlipEnd - afterFlipStart);
      const pose = hubExpandPoseAt(p);
      assert(
        nearly(pose.plateSide, -1, 0.02),
        "card2→3 keeps plateSide −1 (no second flip)"
      );
    }

    let prev = tileOff(hubExpandPoseAt(HUB_EXPAND_START));
    let maxStep = 0;
    for (let i = 1; i <= 800; i++) {
      const p = HUB_EXPAND_START + (i / 800) * HUB_EXPAND_SPAN;
      const off = tileOff(hubExpandPoseAt(p));
      const step = Math.abs(off - prev);
      if (step > maxStep) maxStep = step;
      prev = off;
    }
    assert(
      maxStep < TEXT_W / 8,
      `tile offset continuous (max step ${maxStep.toFixed(3)}px)`
    );
  }

  // Calibration seats fully before exit — no early fade of earlier cards.
  const seated = hubExpandPoseAt(HUB_EXPAND_END);
  assert(seated.cardIndex === 3, "Calibration seated at expand end");
  assert(seated.visible === 1 && seated.scale === 1, "Calibration full presence");
  assert(seated.plateExpand === 1, "Calibration plate fully open");
  assert(
    (seated.cardOpacities[3] ?? 0) === 1,
    "Calibration content fully on at seat"
  );

  // Continuous exit — opacity / scale / plate never cliff over scroll.
  {
    let prevVis = seated.visible;
    let prevScale = seated.scale;
    let prevPlate = seated.plateExpand;
    let sawMid = false;
    for (let i = 1; i <= 200; i++) {
      const p = HUB_EXIT_START + (i / 200) * HUB_EXIT_SPAN;
      const pose = hubExpandPoseAt(p);
      assert(pose.cardIndex === 3, "exit keeps Calibration card");
      assert(pose.visible <= prevVis + 1e-9, "visible never rises on exit");
      assert(pose.scale <= prevScale + 1e-9, "scale never rises on exit");
      assert(
        pose.plateExpand <= prevPlate + 1e-9,
        "plate never re-opens on exit"
      );
      const dVis = prevVis - pose.visible;
      const dScale = prevScale - pose.scale;
      const dPlate = prevPlate - pose.plateExpand;
      assert(dVis < 0.08, `visible step too large (${dVis})`);
      assert(dScale < 0.03, `scale step too large (${dScale})`);
      assert(dPlate < 0.08, `plate step too large (${dPlate})`);
      if (pose.visible > 0.2 && pose.visible < 0.8) sawMid = true;
      prevVis = pose.visible;
      prevScale = pose.scale;
      prevPlate = pose.plateExpand;
    }
    assert(sawMid, "exit opacity passes through mid values (no hard cut)");
    const gone = hubExpandPoseAt(HUB_EXIT_END);
    assert(gone.visible === 0, "invisible at exit end");
    assert(gone.plateExpand === 0, "plate collapsed at exit end");
    assert(gone.scale < 0.9, "scaled down at exit end");
    const deep = hubExpandPoseAt(1);
    assert(deep.visible === 0 && deep.plateExpand === 0, "deep freeze stays gone");
  }
}


console.log(
  [
    "lab-timing.scrollY.test.ts PASS",
    `SETTLE_AT=${SETTLE_AT}`,
    `SETTLE_RISE_VH=${SETTLE_RISE_VH}`,
    `LINES_COMPLETE_AT=${LINES_COMPLETE_AT}`,
    `UNSTICK_START=${UNSTICK_START}`,
    `HUB_EXPAND_START=${HUB_EXPAND_START}`,
    `HUB_EXIT_END=${HUB_EXIT_END}`,
    `LAB_SCROLL_VH=${LAB_SCROLL_VH}`,
    `pin samples=${pinSamples.length}`,
    "dense scan=501",
    "ring-lift continuous",
    "hub-expand sequence",
    "hub-exit continuous",
  ].join(" | ")
);
