"use client";

import {
  motion,
  useMotionValueEvent,
  useSpring,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useRef } from "react";

import {
  HUB_EXPAND_DARK,
  HUB_EXPAND_DARK_RX,
  HUB_EXPAND_HUB_D,
  HUB_EXPAND_PAD,
  HUB_EXPAND_PLATE_RX,
  HUB_EXPAND_TEXT_W,
  HUB_EXPAND_WHITE_H,
  hubExpandPoseAt,
  type HubExpandPose,
} from "./lab-timing";

type CardTone = "dark" | "light";
type CardIconKind = "shield" | "spark" | "orbit" | "layers";

/**
 * Four theme cards — PNG in the tile, copy on the white plate.
 * Order: TL → TR → BL → BR. Cards 0–1 open text on the right; after the
 * single side flip (1→2) cards 2–3 open text on the left.
 * Light-tone tiles morph the face #202020 → #ECECEC (never overlay grey on black).
 * Icon paths share lab-icon-* (HTML/CSS chrome + contain-fit); icon worker owns assets.
 */
export const HUB_EXPAND_CARDS = [
  {
    src: "/hub-expand-icon-privacy.png",
    title: "Data privacy",
    lead: "Keep plant data local — or on EU servers you control.",
    body: "Local-first by default. Shared labs stay in the EU when you need them, with clear residency and no training on your batches. Your process data never becomes someone else’s model.",
    tone: "dark" as CardTone,
    icon: "shield" as CardIconKind,
    category: "Privacy",
  },
  {
    src: "/hub-expand-icon-warning.png",
    title: "Early warning system",
    lead: "Spot drift before it becomes downtime.",
    body: "Watch live signals across the run and catch slow slips while there’s still time to act. Alerts land with context — not noise — so operators can intervene before a batch is lost.",
    tone: "light" as CardTone,
    icon: "spark" as CardIconKind,
    category: "Warning",
  },
  {
    src: "/hub-expand-icon-operators.png",
    title: "Operators stay in control",
    lead: "Approve every action before it runs.",
    body: "Nothing ships without a human gate. Pause, edit, or refuse in one step — the lab proposes, the plant decides. Supervision stays with the people who know the process.",
    tone: "light" as CardTone,
    icon: "orbit" as CardIconKind,
    category: "Control",
  },
  {
    src: "/hub-expand-icon-calibration.png",
    title: "Calibration",
    lead: "Keep every reading true to the plant.",
    body: "Anchor sensors to ground truth so the model never drifts from the floor. Recalibrate against real tanks, not synthetic averages — yield stays honest run after run.",
    tone: "dark" as CardTone,
    icon: "layers" as CardIconKind,
    category: "Calibration",
  },
] as const;

const FACE_DARK = "#202020";
const FACE_LIGHT = "#ECECEC";

/** Soft Framer smooth — high damping so scroll still leads; no rubbery overshoot. */
const EXPAND_SMOOTH = { stiffness: 140, damping: 32, mass: 0.42 } as const;

/** Same layered face shadow as .lab-map-card--dark — strength 0 → none. */
const FACE_SHADOW_LAYERS = [
  { y: 2, blur: 4, alpha: 0.15 },
  { y: 10, blur: 20, alpha: 0.08 },
  { y: 4, blur: 6, alpha: 0.16 },
  { y: 1, blur: 2, alpha: 0.2 },
  { y: 20, blur: 40, alpha: 0.06 },
  { y: 0.5, blur: 1, alpha: 0.25 },
] as const;

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

function lerpHex(a: string, b: string, t: number): string {
  const [ar, ag, ab] = hexToRgb(a);
  const [br, bg, bb] = hexToRgb(b);
  const r = Math.round(lerp(ar, br, t));
  const g = Math.round(lerp(ag, bg, t));
  const bl = Math.round(lerp(ab, bb, t));
  return `rgb(${r}, ${g}, ${bl})`;
}

function cardOpacityAt(s: HubExpandPose, i: number, reduced: boolean): number {
  if (reduced) return i === 0 ? 1 : 0;
  return s.cardOpacities[i] ?? 0;
}

/**
 * Face shadow string for a continuous light amount.
 * light=0 → full dark-face shadow; light=1 → literally none (no residual grey shadow).
 */
/** Quantized shadow strings — identical envelope, far fewer style rewrites. */
const FACE_SHADOW_STEPS = 32;
const FACE_SHADOW_CACHE: string[] = Array.from(
  { length: FACE_SHADOW_STEPS + 1 },
  (_, i) => {
    const strength = 1 - i / FACE_SHADOW_STEPS;
    if (strength < 0.01) return "none";
    return FACE_SHADOW_LAYERS.map(
      (l) => `0 ${l.y}px ${l.blur}px rgba(0, 0, 0, ${l.alpha * strength})`
    ).join(", ");
  }
);

function faceShadowAt(light: number): string {
  const q = Math.round(Math.max(0, Math.min(1, light)) * FACE_SHADOW_STEPS);
  return FACE_SHADOW_CACHE[q] ?? "none";
}

/**
 * Live plate + tile geometry from morph + plateExpand + continuous plateSide.
 * Base plate tracks the growing square (never full-width while tile is small).
 * `center` = plateSide × textExtra / 2 — continuous in plateSide so L↔R
 * slides are one interpolation. With assemblyCenter=1, assemblyX = −center.
 */
export function plateGeom(
  morph: number,
  plateExpand: number,
  plateSide: number
) {
  const tile = lerp(HUB_EXPAND_HUB_D, HUB_EXPAND_DARK, morph);
  const pad = HUB_EXPAND_PAD * morph;
  const base = tile + 2 * pad;
  const textExtra = plateExpand * HUB_EXPAND_TEXT_W;
  const width = base + textExtra;
  const height = lerp(HUB_EXPAND_HUB_D, HUB_EXPAND_WHITE_H, morph);
  const radius = lerp(HUB_EXPAND_HUB_D / 2, HUB_EXPAND_PLATE_RX, morph);
  const center = (plateSide * textExtra) / 2;
  const left = center - width / 2;
  return { tile, pad, base, width, height, radius, left, center, textExtra };
}

/** Tile (dark square) viewport offset — must stay continuous across flips. */
export function hubTileOffset(
  morph: number,
  plateExpand: number,
  plateSide: number,
  assemblyCenter: number
): number {
  return -plateGeom(morph, plateExpand, plateSide).center * assemblyCenter;
}

/** Category icons — same language as mind-map side pills, sized for the plate. */
function PanelIcon({ kind }: { kind: CardIconKind }) {
  const common = {
    width: 22,
    height: 22,
    viewBox: "0 0 14 14",
    fill: "none" as const,
    "aria-hidden": true as const,
  };
  if (kind === "shield") {
    return (
      <svg {...common}>
        <path
          d="M7 1.8 L11.5 3.4 V7.1 C11.5 9.8 9.5 11.7 7 12.4 C4.5 11.7 2.5 9.8 2.5 7.1 V3.4 Z"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinejoin="round"
        />
        <path
          d="M5.2 7.1 L6.4 8.3 L8.9 5.7"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  if (kind === "spark") {
    return (
      <svg {...common}>
        <path
          d="M7 1.5 V4.2 M7 9.8 V12.5 M1.5 7 H4.2 M9.8 7 H12.5"
          stroke="currentColor"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <circle cx="7" cy="7" r="2.1" stroke="currentColor" strokeWidth="1.25" />
      </svg>
    );
  }
  if (kind === "orbit") {
    return (
      <svg {...common}>
        <circle cx="7" cy="7" r="5.25" stroke="currentColor" strokeWidth="1.25" />
        <circle cx="7" cy="7" r="1.6" fill="currentColor" />
        <circle cx="11.2" cy="4.2" r="1.15" fill="currentColor" opacity="0.55" />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <path
        d="M7 2.2 L12 5 L7 7.8 L2 5 Z"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinejoin="round"
      />
      <path
        d="M2 7.2 L7 10 L12 7.2"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M2 9.2 L7 12 L12 9.2"
        stroke="currentColor"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity="0.55"
      />
    </svg>
  );
}

/**
 * Scroll-driven hub morph: black disc → square tile; white plate grows WITH
 * the square, then cycles four cards with icon/copy crossfade. The dark
 * square flips L↔R once (between cards 2 and 3); same-side cycles stay put.
 * After the first open the whole assembly is viewport-centred.
 *
 * Framer soft-smooths morph + face only — plateExpand / plateSide / assembly
 * stay exact so the side flip never desyncs into an edge jump or flicker.
 */
export function HubExpandCard({
  scrollYProgress,
  reduced,
}: {
  scrollYProgress: MotionValue<number>;
  reduced: boolean;
}) {
  const pose = useTransform(scrollYProgress, (p) => hubExpandPoseAt(p));

  const morphRaw = useTransform(pose, (s: HubExpandPose) =>
    reduced ? 1 : s.morph
  );
  const faceLightRaw = useTransform(pose, (s: HubExpandPose) =>
    reduced
      ? HUB_EXPAND_CARDS[0]!.tone === "light"
        ? 1
        : 0
      : s.faceLight
  );
  const morphS = useSpring(morphRaw, EXPAND_SMOOTH);
  const faceLightS = useSpring(faceLightRaw, EXPAND_SMOOTH);

  const plateExpandMV = useTransform(pose, (s: HubExpandPose) =>
    reduced ? 1 : s.plateExpand
  );
  const assemblyMV = useTransform(pose, (s: HubExpandPose) =>
    reduced ? 1 : s.assemblyCenter
  );

  const rootOpacity = useTransform(pose, (s: HubExpandPose) =>
    reduced ? 0 : s.visible
  );
  const rootScale = useTransform(pose, (s: HubExpandPose) =>
    reduced ? 1 : s.scale
  );
  const rootRef = useRef<HTMLDivElement | null>(null);
  useMotionValueEvent(rootOpacity, "change", (o) => {
    const el = rootRef.current;
    if (!el) return;
    const next = o < 0.01 ? "true" : "false";
    if (el.dataset.labPaintSkip === next) return;
    el.dataset.labPaintSkip = next;
  });

  const plateSideMV = useTransform(pose, (s: HubExpandPose) =>
    reduced ? 1 : s.plateSide
  );

  /**
   * Shift = −plateCenter × assemblyCenter. With assemblyCenter latched at 1
   * for the whole first-open expand window, width growth and centering are
   * the same interpolation (plateGeom.center already tracks plateExpand).
   */
  const assemblyX = useTransform(
    [morphS, plateExpandMV, plateSideMV, assemblyMV],
    (vals: number[]) => {
      const [morph, expand, side, center] = vals as [
        number,
        number,
        number,
        number,
      ];
      return hubTileOffset(morph, expand, side, center);
    }
  );

  const darkSize = useTransform(morphS, (m) =>
    lerp(HUB_EXPAND_HUB_D, HUB_EXPAND_DARK, m)
  );
  const darkRadius = useTransform(morphS, (m) =>
    lerp(HUB_EXPAND_HUB_D / 2, HUB_EXPAND_DARK_RX, m)
  );

  const plateWidth = useTransform(
    [morphS, plateExpandMV, plateSideMV],
    (vals: number[]) => plateGeom(vals[0]!, vals[1]!, vals[2]!).width
  );
  const plateHeight = useTransform(morphS, (m) =>
    lerp(HUB_EXPAND_HUB_D, HUB_EXPAND_WHITE_H, m)
  );
  const plateRadius = useTransform(morphS, (m) =>
    lerp(HUB_EXPAND_HUB_D / 2, HUB_EXPAND_PLATE_RX, m)
  );
  const plateLeft = useTransform(
    [morphS, plateExpandMV, plateSideMV],
    (vals: number[]) => plateGeom(vals[0]!, vals[1]!, vals[2]!).left
  );
  const plateOpacity = useTransform(morphS, (m) => Math.min(1, m * 1.35));

  const iconOpacity = useTransform(pose, (s: HubExpandPose) =>
    reduced ? 1 : s.iconOpacity
  );
  const textOpacity = useTransform(pose, (s: HubExpandPose) =>
    reduced ? 1 : s.textOpacity
  );

  /**
   * Text column clip sits in the plate’s expanded pad.
   * Clip width tracks plateExpand; INNER copy stays full column width.
   * Continuous side: lerp left↔right text origin with plateSide.
   */
  const textClipLeft = useTransform(
    [morphS, plateExpandMV, plateSideMV],
    (vals: number[]) => {
      const [morph, expand, side] = vals as [number, number, number];
      const g = plateGeom(morph, expand, side);
      const rightOrigin = g.tile / 2 + g.pad;
      const leftOrigin = g.left + g.pad;
      const t = (side + 1) / 2; // 1 = right text, 0 = left text
      return leftOrigin + (rightOrigin - leftOrigin) * t;
    }
  );
  const textClipWidth = useTransform(
    [morphS, plateExpandMV, plateSideMV],
    (vals: number[]) => {
      const [morph, expand] = vals as [number, number, number];
      const g = plateGeom(morph, expand, 1);
      return Math.max(0, expand * HUB_EXPAND_TEXT_W - g.pad * 0.25);
    }
  );
  const textInnerWidth = useTransform(morphS, (m) => {
    const g = plateGeom(m, 1, 1);
    return Math.max(0, HUB_EXPAND_TEXT_W - g.pad * 1.15);
  });
  const textHeight = useTransform(morphS, (m) => {
    const g = plateGeom(m, 1, 1);
    return Math.max(0, g.height - 2 * g.pad);
  });
  // Text column sits in the plate content box (pad inset); stack is
  // justify-center so copy is vertically balanced — not ceiling-glued.
  const textTop = useTransform(morphS, (m) => {
    const g = plateGeom(m, 1, 1);
    return -g.height / 2 + g.pad;
  });

  const faceBackground = useTransform(faceLightS, (light) =>
    lerpHex(FACE_DARK, FACE_LIGHT, light)
  );
  const faceShadow = useTransform(faceLightS, (light) => faceShadowAt(light));

  const card0 = useTransform(pose, (s): number =>
    cardOpacityAt(s, 0, !!reduced)
  );
  const card1 = useTransform(pose, (s): number =>
    cardOpacityAt(s, 1, !!reduced)
  );
  const card2 = useTransform(pose, (s): number =>
    cardOpacityAt(s, 2, !!reduced)
  );
  const card3 = useTransform(pose, (s): number =>
    cardOpacityAt(s, 3, !!reduced)
  );
  const cardOps = [card0, card1, card2, card3];

  const icon0 = useTransform(
    [iconOpacity, card0],
    (vals: number[]) => vals[0]! * vals[1]!
  );
  const icon1 = useTransform(
    [iconOpacity, card1],
    (vals: number[]) => vals[0]! * vals[1]!
  );
  const icon2 = useTransform(
    [iconOpacity, card2],
    (vals: number[]) => vals[0]! * vals[1]!
  );
  const icon3 = useTransform(
    [iconOpacity, card3],
    (vals: number[]) => vals[0]! * vals[1]!
  );
  const iconOps = [icon0, icon1, icon2, icon3];

  return (
    <motion.div
      ref={rootRef}
      className="hub-expand pointer-events-none absolute left-1/2 top-[84.9%] z-[6] lab-gpu-root lab-gpu-layer"
      data-lab-paint-skip="true"
      style={{
        opacity: rootOpacity,
        scale: rootScale,
        x: assemblyX,
        translateZ: 0,
        width: 0,
        height: 0,
      }}
      aria-hidden="true"
    >
      {/* White plate — under the tile; width tracks morph then text expand. */}
      <motion.div
        className="hub-expand-plate absolute"
        style={{
          left: plateLeft,
          top: useTransform(plateHeight, (h) => -h / 2),
          width: plateWidth,
          height: plateHeight,
          borderRadius: plateRadius,
          opacity: plateOpacity,
        }}
      />

      {/* Text column — vertically centred in plate; clip reveals full-width copy. */}
      <motion.div
        className="hub-expand-text absolute flex items-stretch overflow-hidden"
        style={{
          opacity: textOpacity,
          left: textClipLeft,
          top: textTop,
          width: textClipWidth,
          height: textHeight,
          justifyContent: "flex-start",
        }}
      >
        <motion.div
          className="hub-expand-text-inner relative flex h-full shrink-0 flex-col justify-center"
          style={{ width: textInnerWidth, minWidth: textInnerWidth }}
        >
          {HUB_EXPAND_CARDS.map((card, i) => (
            <motion.div
              key={card.title}
              className="hub-expand-text-block absolute inset-0 flex flex-col justify-center"
              style={{ opacity: cardOps[i] }}
            >
              <span className="hub-expand-category" aria-hidden="true">
                <span className="hub-expand-category-icon">
                  <PanelIcon kind={card.icon} />
                </span>
                <span className="hub-expand-category-label">{card.category}</span>
              </span>
              <p className="hub-expand-title m-0">{card.title}</p>
              <p className="hub-expand-lead m-0">{card.lead}</p>
              <p className="hub-expand-body m-0">{card.body}</p>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>

      {/* Tile — morphs from hub circle; face colour + shadow follow faceLight. */}
      <motion.div
        className="hub-expand-dark absolute"
        style={{
          left: useTransform(darkSize, (s) => -s / 2),
          top: useTransform(darkSize, (s) => -s / 2),
          width: darkSize,
          height: darkSize,
          borderRadius: darkRadius,
        }}
      >
        <motion.div
          className="hub-expand-dark-face"
          style={{ backgroundColor: faceBackground, boxShadow: faceShadow }}
        >
          {HUB_EXPAND_CARDS.map((card, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <motion.img
              key={card.src}
              src={card.src}
              alt=""
              draggable={false}
              className="hub-expand-icon absolute left-[16%] top-[16%] h-[68%] w-[68%]"
              style={{ opacity: iconOps[i] }}
            />
          ))}
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

/** Opacity of the legacy SVG hub disc — fades as expand morph starts. */
export function useHubCircleOpacity(
  scrollYProgress: MotionValue<number>,
  reduced: boolean
) {
  return useTransform(scrollYProgress, (p) => {
    if (reduced) return 1;
    return hubExpandPoseAt(p).hubCircleOpacity;
  });
}
