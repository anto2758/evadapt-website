"use client";

import { useEffect, useState } from "react";

import {
  CIRCLES_COVER_H,
  ConcentricCirclesBackground,
  COVERABLE_RING_COUNT,
  FIELD_COLOR,
  VIEW_H as CIRCLES_VIEW_H,
  VIEW_W as CIRCLES_VIEW_W,
} from "@/components/concentric-circles-background";
import LightRays from "@/components/light-rays";

import { LabMindMap } from "./_components/lab-mind-map";
import { MarketingPageShell } from "./_components/marketing-page-shell";

/** Match prior cover scale: max(vw/W, dvh/coverH); taller than dvh so full discs fit. */
const CIRCLES_LAYER_HEIGHT = `max(calc(100vw * ${CIRCLES_VIEW_H} / ${CIRCLES_VIEW_W}), calc(100dvh * ${CIRCLES_VIEW_H} / ${CIRCLES_COVER_H}))`;

/**
 * Staggered scroll windows (progress 0→1 over ~1.35vh of scroll).
 * Outer ring first; innermost never covered.
 */
const COVER_WINDOWS: readonly [number, number][] = [
  [0.03, 0.3],
  [0.2, 0.5],
  [0.4, 0.7],
];

function smoothstep(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
}

function useStaggeredRingCovers(): number[] {
  const [covers, setCovers] = useState(() =>
    Array.from({ length: COVERABLE_RING_COUNT }, () => 0)
  );

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;

    const readScrollTop = (surface: HTMLElement | null) =>
      Math.max(
        surface?.scrollTop ?? 0,
        window.scrollY,
        document.documentElement.scrollTop,
        document.body.scrollTop
      );

    const sync = () => {
      const surface = document.querySelector<HTMLElement>(
        "[data-marketing-page-scroll-surface]"
      );
      const vh = surface?.clientHeight || window.innerHeight || 1;
      const progress = Math.min(1, Math.max(0, readScrollTop(surface) / (vh * 1.35)));

      const next = COVER_WINDOWS.slice(0, COVERABLE_RING_COUNT).map(([start, end]) => {
        if (reduced) {
          return progress >= (start + end) / 2 ? 1 : 0;
        }
        return smoothstep((progress - start) / (end - start));
      });

      setCovers((prev) => {
        if (
          prev.length === next.length &&
          prev.every((value, i) => Math.abs(value - next[i]) < 0.001)
        ) {
          return prev;
        }
        return next;
      });
    };

    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(sync);
    };

    sync();
    const surface = document.querySelector<HTMLElement>(
      "[data-marketing-page-scroll-surface]"
    );
    surface?.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      cancelAnimationFrame(raf);
      surface?.removeEventListener("scroll", onScroll);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  return covers;
}

export default function MarketingPage() {
  const ringCovers = useStaggeredRingCovers();

  return (
    <MarketingPageShell>
      {/* Tall scroll page; mid/lower field continues under the full 300vh (no hard cut). */}
      <div
        className="relative h-[300vh]"
        style={{ backgroundColor: FIELD_COLOR }}
      >
        {/* Full discs flush to the top so the crown wash sits under the navbar
            (no solid FIELD_COLOR strip from a downward translate). */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 z-0 w-full"
          style={{ height: CIRCLES_LAYER_HEIGHT }}
        >
          <div className="absolute inset-0">
            <ConcentricCirclesBackground covers={ringCovers} />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[1]"
          >
            <LightRays
              raysOrigin="top-center"
              raysColor="#C8D4E4"
              lightMode
              followMouse
              mouseInfluence={0.05}
              intensity={0.35}
              opacity={0.22}
              glow={0.25}
              haze={0.12}
              lightSpread={0.65}
              rayLength={2.2}
              rayDensity={0.85}
              raysSpeed={0.55}
              cursorShadow={false}
              clickPulse={false}
              pulsating={false}
            />
          </div>
        </div>

        {/* Hero + mind-map share the first viewport — hub + cards visible without scroll. */}
        <main className="pointer-events-none relative z-[2]">
          <section className="flex h-dvh flex-col items-center px-3 pb-5 pt-[76px] text-center sm:px-6 sm:pb-6 sm:pt-[88px] lg:px-8 lg:pt-[96px]">
            <h1 className="pointer-events-auto mx-auto mb-2 max-w-[22ch] shrink-0 text-[32px] font-medium leading-[0.98] tracking-[-0.055em] text-[#1c2430] sm:mb-3 sm:text-[44px] lg:text-[54px]">
              <span
                className="italic tracking-normal"
                style={{
                  fontFamily: "var(--font-lora)",
                  fontStyle: "italic",
                  color: "#1a4f8c",
                }}
              >
                Evadapt
              </span>{" "}
              <span
                style={{
                  backgroundImage:
                    "linear-gradient(175deg, #171c24 0%, #3a4656 52%, #627388 100%)",
                  WebkitBackgroundClip: "text",
                  backgroundClip: "text",
                  color: "transparent",
                }}
              >
                ML Lab exploration.
              </span>
            </h1>

            <LabMindMap />
          </section>
        </main>
      </div>
    </MarketingPageShell>
  );
}
