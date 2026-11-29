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
 *   5. (UNSTICK_END, HUB_EXPAND]      — rings/chrome frozen; quiet beat
 *   6. [HUB_EXPAND_START, HUB_EXPAND_END] — hub → square + white plate cycle
 *   7. (HUB_EXPAND_END, 1]            — expand pose frozen
 */

/** Scroll runway in vh — long enough for slow post-gate exit + fluid expand. */
export const LAB_SCROLL_VH = 1200;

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
 * Quiet beat after unstick freezes before the hub morphs into the expand card.
 */
export const HUB_EXPAND_BUFFER = 0.02;
export const HUB_EXPAND_START = UNSTICK_END + HUB_EXPAND_BUFFER;

/**
 * Progress span for hub morph + first open + three flip cycles (~520vh).
 * Extra runway so morph / plate / face / flips ease — no wheel-race snaps.
 */
export const HUB_EXPAND_SPAN = 520 / LAB_SCROLL_VH;
export const HUB_EXPAND_END = HUB_EXPAND_START + HUB_EXPAND_SPAN;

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

/**
 * Linear 0→1 hub-expand progress. Scroll-scrubbed (no outer ease) so flips
 * stay under the wheel; sub-phases ease inside hubExpandPoseAt.
 */
export function hubExpandProgressAt(p: number): number {
  if (p <= HUB_EXPAND_START) return 0;
  if (p >= HUB_EXPAND_END) return 1;
  return (p - HUB_EXPAND_START) / HUB_EXPAND_SPAN;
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
 * Local e ∈ [0,1] (premium / fluid — long overlapping eases):
 *   0.00–0.22  circle → square morph; white plate width tracks tile+pad
 *   0.12–0.36  text plate opens right (card 0) — overlaps end of morph
 *   0.24–0.40  icon + text in; assembly begins centering
 *   then for cards 1..3: long collapse → soft swap → long open
 *
 * White plate never sits full-width while the tile is still a small square:
 * base plate = lerp(hub, tile+pad, morph); text width adds via plateExpand.
 * faceLight eases continuously across each flip (no colour/shadow snap).
 */
export type HubExpandPose = {
  /** Overall presence (0 before start). */
  visible: number;
  /** 0 = resting hub circle, 1 = full dark square. */
  morph: number;
  /** Opacity of the original SVG hub disc (fades as morph starts). */
  hubCircleOpacity: number;
  /** 0 = tile+pad only, 1 = full white plate (text column open). */
  plateExpand: number;
  /** 1 = text right of PNG, -1 = text left of PNG. */
  plateSide: number;
  /** Active card 0..3. */
  cardIndex: number;
  iconOpacity: number;
  textOpacity: number;
  /**
   * 0 = face #202020, 1 = face #ECECEC — continuous morph (no overlay snap).
   * Also drives face-shadow strength (1 → shadow, 0 → none).
   */
  faceLight: number;
  /**
   * 0 = keep tile on hub centre; 1 = shift so the white plate is
   * viewport-centred. Eases in as the first card finishes opening; stays 1.
   */
  assemblyCenter: number;
};

const HUB_CARD_COUNT = 4;

/** Card face tones — must match HUB_EXPAND_CARDS order in hub-expand-card.tsx. */
const HUB_CARD_FACE_LIGHT = [0, 1, 1, 0] as const;

function faceLightForCard(index: number): number {
  return HUB_CARD_FACE_LIGHT[Math.min(HUB_CARD_COUNT - 1, Math.max(0, index))]!;
}

/**
 * First-card local window ends here; flips for cards 1..3 fill the rest.
 * Keep in sync with hubExpandPoseAt branches + stem-fade window.
 */
export const HUB_EXPAND_FIRST_OPEN_END = 0.4;

export function hubExpandPoseAt(p: number): HubExpandPose {
  const e = hubExpandProgressAt(p);
  if (e <= 0) {
    return {
      visible: 0,
      morph: 0,
      hubCircleOpacity: 1,
      plateExpand: 0,
      plateSide: 1,
      cardIndex: 0,
      iconOpacity: 0,
      textOpacity: 0,
      faceLight: 0,
      assemblyCenter: 0,
    };
  }

  // Long morph — plate base width tracks this same curve in the card.
  const morph = seg(e, 0, 0.22);
  const hubCircleOpacity = 1 - seg(e, 0, 0.14);

  // Card 0 open (right). Text column opens overlapping the late morph.
  if (e < HUB_EXPAND_FIRST_OPEN_END) {
    const plateExpand = seg(e, 0.12, 0.36);
    const textOpacity = seg(e, 0.26, 0.38);
    const iconOpacity = seg(e, 0.22, 0.36);
    const assemblyCenter = seg(e, 0.3, 0.4);
    return {
      visible: 1,
      morph,
      hubCircleOpacity,
      plateExpand,
      plateSide: 1,
      cardIndex: 0,
      iconOpacity,
      textOpacity,
      faceLight: faceLightForCard(0),
      assemblyCenter,
    };
  }

  // Transitions for cards 1..3 — each cycle of remaining local progress.
  const afterFirst = e - HUB_EXPAND_FIRST_OPEN_END;
  const cycle = (1 - HUB_EXPAND_FIRST_OPEN_END) / (HUB_CARD_COUNT - 1);
  const flipIndex = Math.min(
    HUB_CARD_COUNT - 2,
    Math.floor(afterFirst / cycle)
  );
  const cardIndex = flipIndex + 1;
  const local = (afterFirst - flipIndex * cycle) / cycle; // 0→1 inside cycle
  // Odd cards (1,3) open left; even (2) open right.
  const plateSide = cardIndex % 2 === 1 ? -1 : 1;
  const prevIndex = cardIndex - 1;
  const prevSide = prevIndex % 2 === 1 ? -1 : 1;
  const prevLight = faceLightForCard(prevIndex);
  const nextLight = faceLightForCard(cardIndex);
  // Face colour/shadow eases across the whole flip (no mid-swap snap).
  const faceLight =
    prevLight + (nextLight - prevLight) * seg(local, 0.2, 0.78);

  // 0–0.2 hold previous fully open.
  if (local < 0.2) {
    return {
      visible: 1,
      morph: 1,
      hubCircleOpacity: 0,
      plateExpand: 1,
      plateSide: prevSide,
      cardIndex: prevIndex,
      iconOpacity: 1,
      textOpacity: 1,
      faceLight: prevLight,
      assemblyCenter: 1,
    };
  }

  // 0.2–0.46 long collapse + fade previous copy.
  if (local < 0.46) {
    const collapse = seg(local, 0.2, 0.46);
    const fade = 1 - collapse;
    return {
      visible: 1,
      morph: 1,
      hubCircleOpacity: 0,
      plateExpand: 1 - collapse,
      plateSide: prevSide,
      cardIndex: prevIndex,
      iconOpacity: fade,
      textOpacity: fade,
      faceLight,
      assemblyCenter: 1,
    };
  }

  // 0.46–0.52 soft collapsed beat — side swap while plate is closed.
  if (local < 0.52) {
    return {
      visible: 1,
      morph: 1,
      hubCircleOpacity: 0,
      plateExpand: 0,
      plateSide,
      cardIndex,
      iconOpacity: 0,
      textOpacity: 0,
      faceLight,
      assemblyCenter: 1,
    };
  }

  // 0.52–1.0 long expand opposite + reveal content.
  const plateExpand = seg(local, 0.52, 0.86);
  const iconOpacity = seg(local, 0.58, 0.86);
  const textOpacity = seg(local, 0.62, 0.92);
  return {
    visible: 1,
    morph: 1,
    hubCircleOpacity: 0,
    plateExpand,
    plateSide,
    cardIndex,
    iconOpacity,
    textOpacity,
    faceLight,
    assemblyCenter: 1,
  };
}

/** Phase label for tests / debug. */
export function scrollPhaseAt(
  p: number
): "settle" | "lines" | "buffer" | "unstick" | "hub-expand" | "done" {
  if (p < SETTLE_AT) return "settle";
  if (p < LINES_COMPLETE_AT) return "lines";
  if (p <= UNSTICK_START) return "buffer";
  if (p < HUB_EXPAND_START) return "unstick";
  if (p <= HUB_EXPAND_END) return "hub-expand";
  return "done";
}
