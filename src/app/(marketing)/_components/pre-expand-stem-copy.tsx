"use client";

import {
  motion,
  useMotionValueEvent,
  useTransform,
  type MotionValue,
} from "framer-motion";
import { useRef } from "react";

import {
  PRE_EXPAND_LEFT_COPY,
  PRE_EXPAND_RIGHT_COPY,
  preExpandCopyOpacityAt,
  preExpandLeftPoseAt,
  preExpandRightPoseAt,
} from "./lab-timing";

function splitWords(copy: string): string[] {
  return copy.trim().split(/\s+/).filter(Boolean);
}

const LEFT_WORDS = splitWords(PRE_EXPAND_LEFT_COPY);
const RIGHT_WORDS = splitWords(PRE_EXPAND_RIGHT_COPY);

function wordOpacityAt(lineProgress: number, index: number, total: number) {
  if (total <= 0) return 1;
  if (lineProgress <= 0) return 0;
  const start = index / total;
  const end = Math.min(1, (index + 0.9) / total);
  if (lineProgress <= start) return 0;
  if (lineProgress >= end) return 1;
  const t = (lineProgress - start) / (end - start);
  return t * t * (3 - 2 * t);
}

function StemWord({
  word,
  index,
  total,
  lineProgress,
  reduced,
}: {
  word: string;
  index: number;
  total: number;
  lineProgress: MotionValue<number>;
  reduced: boolean;
}) {
  const opacity = useTransform(lineProgress, (p) =>
    reduced ? 1 : wordOpacityAt(p, index, total)
  );

  return (
    <motion.span className="pre-expand-word" style={{ opacity }}>
      {word}
      {index < total - 1 ? " " : ""}
    </motion.span>
  );
}

function StemLine({
  words,
  align,
  wordProgress,
  opacity,
  y,
  reduced,
}: {
  words: string[];
  align: "left" | "right";
  wordProgress: MotionValue<number>;
  opacity: MotionValue<number>;
  y: MotionValue<string>;
  reduced: boolean;
}) {
  return (
    <motion.p
      className={`pre-expand-line pre-expand-line--${align}`}
      style={{ opacity, y, translateZ: 0 }}
      aria-hidden="true"
    >
      {words.map((word, i) => (
        <StemWord
          key={`${align}-${i}-${word}`}
          word={word}
          index={i}
          total={words.length}
          lineProgress={wordProgress}
          reduced={reduced}
        />
      ))}
    </motion.p>
  );
}

/**
 * Post-unstick / pre-hub-expand stem copy.
 * Left: word reveal → sticky → slow unstick. Right only after left is gone,
 * then the same sticky→slow-unstick fate. Expand gated until both finish.
 */
export function PreExpandStemCopy({
  scrollYProgress,
  reduced,
}: {
  scrollYProgress: MotionValue<number>;
  reduced: boolean;
}) {
  const rootOpacity = useTransform(scrollYProgress, (p) =>
    reduced ? (preExpandCopyOpacityAt(p) > 0 ? 1 : 0) : preExpandCopyOpacityAt(p)
  );
  const rootRef = useRef<HTMLDivElement | null>(null);
  useMotionValueEvent(rootOpacity, "change", (o) => {
    const el = rootRef.current;
    if (!el) return;
    const next = o < 0.01 ? "true" : "false";
    if (el.dataset.labPaintSkip === next) return;
    el.dataset.labPaintSkip = next;
  });

  // One pose sample per side — avoid re-running poseAt 3× per scroll tick.
  const leftPose = useTransform(scrollYProgress, (p) =>
    preExpandLeftPoseAt(p)
  );
  const rightPose = useTransform(scrollYProgress, (p) =>
    preExpandRightPoseAt(p)
  );

  const leftWord = useTransform(leftPose, (pose) => {
    if (reduced) return pose.wordProgress > 0 ? 1 : 0;
    return pose.wordProgress;
  });
  const leftOpacity = useTransform(leftPose, (pose) => {
    if (reduced) return pose.opacity > 0.5 ? 1 : 0;
    return pose.opacity;
  });
  const leftY = useTransform(leftPose, (pose) => {
    if (reduced) return "0vh";
    return `${pose.yVh}vh`;
  });

  const rightWord = useTransform(rightPose, (pose) => {
    if (reduced) return pose.wordProgress > 0 ? 1 : 0;
    return pose.wordProgress;
  });
  const rightOpacity = useTransform(rightPose, (pose) => {
    if (reduced) return pose.opacity > 0.5 ? 1 : 0;
    return pose.opacity;
  });
  const rightY = useTransform(rightPose, (pose) => {
    if (reduced) return "0vh";
    return `${pose.yVh}vh`;
  });

  return (
    <motion.div
      ref={rootRef}
      className="pre-expand-stem-copy pointer-events-none absolute inset-0 z-[4] lab-gpu-root lab-gpu-layer"
      data-lab-paint-skip="true"
      style={{ opacity: rootOpacity, translateZ: 0 }}
      aria-hidden="true"
    >
      <div className="pre-expand-stem-copy-inner">
        <StemLine
          words={LEFT_WORDS}
          align="left"
          wordProgress={leftWord}
          opacity={leftOpacity}
          y={leftY}
          reduced={reduced}
        />
        <StemLine
          words={RIGHT_WORDS}
          align="right"
          wordProgress={rightWord}
          opacity={rightOpacity}
          y={rightY}
          reduced={reduced}
        />
      </div>
    </motion.div>
  );
}
