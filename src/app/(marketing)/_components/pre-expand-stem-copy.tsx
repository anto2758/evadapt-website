"use client";

import {
  motion,
  useTransform,
  type MotionValue,
} from "framer-motion";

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

  const leftWord = useTransform(scrollYProgress, (p) => {
    const pose = preExpandLeftPoseAt(p);
    if (reduced) return pose.wordProgress > 0 ? 1 : 0;
    return pose.wordProgress;
  });
  const leftOpacity = useTransform(scrollYProgress, (p) => {
    const pose = preExpandLeftPoseAt(p);
    if (reduced) return pose.opacity > 0.5 ? 1 : 0;
    return pose.opacity;
  });
  const leftY = useTransform(scrollYProgress, (p) => {
    if (reduced) return "0vh";
    return `${preExpandLeftPoseAt(p).yVh}vh`;
  });

  const rightWord = useTransform(scrollYProgress, (p) => {
    const pose = preExpandRightPoseAt(p);
    if (reduced) return pose.wordProgress > 0 ? 1 : 0;
    return pose.wordProgress;
  });
  const rightOpacity = useTransform(scrollYProgress, (p) => {
    const pose = preExpandRightPoseAt(p);
    if (reduced) return pose.opacity > 0.5 ? 1 : 0;
    return pose.opacity;
  });
  const rightY = useTransform(scrollYProgress, (p) => {
    if (reduced) return "0vh";
    return `${preExpandRightPoseAt(p).yVh}vh`;
  });

  return (
    <motion.div
      className="pre-expand-stem-copy pointer-events-none absolute inset-0 z-[4] lab-gpu-layer"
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
