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
  preExpandLeftProgressAt,
  preExpandRightProgressAt,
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
  lineProgress,
  reduced,
}: {
  words: string[];
  align: "left" | "right";
  lineProgress: MotionValue<number>;
  reduced: boolean;
}) {
  return (
    <p
      className={`pre-expand-line pre-expand-line--${align}`}
      aria-hidden="true"
    >
      {words.map((word, i) => (
        <StemWord
          key={`${align}-${i}-${word}`}
          word={word}
          index={i}
          total={words.length}
          lineProgress={lineProgress}
          reduced={reduced}
        />
      ))}
    </p>
  );
}

/**
 * Post-unstick / pre-hub-expand stem copy: word-by-word LEFT, then RIGHT.
 * Expand progress stays gated at 0 until both lines finish (lab-timing).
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
  const leftProgress = useTransform(scrollYProgress, (p) =>
    reduced
      ? preExpandLeftProgressAt(p) > 0
        ? 1
        : 0
      : preExpandLeftProgressAt(p)
  );
  const rightProgress = useTransform(scrollYProgress, (p) =>
    reduced
      ? preExpandRightProgressAt(p) > 0
        ? 1
        : 0
      : preExpandRightProgressAt(p)
  );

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
          lineProgress={leftProgress}
          reduced={reduced}
        />
        <StemLine
          words={RIGHT_WORDS}
          align="right"
          lineProgress={rightProgress}
          reduced={reduced}
        />
      </div>
    </motion.div>
  );
}
