"use client";

import {
  CIRCLES_COVER_H,
  ConcentricCirclesBackground,
  DISC_CY,
  FIELD_COLOR,
  HUB_VIEWPORT_FRAC,
  VIEW_H as CIRCLES_VIEW_H,
  VIEW_W as CIRCLES_VIEW_W,
} from "@/components/concentric-circles-background";
import LightRays from "@/components/light-rays";

import { LabMindMap } from "./_components/lab-mind-map";
import { MarketingPageShell } from "./_components/marketing-page-shell";

/**
 * Pre-blow-up cover scale (CIRCLES_COVER_H = 1120): CSS px / SVG unit = dvh / COVER.
 * Layer is centered; top pins DISC_CY to HUB_VIEWPORT_FRAC (same as mind-map hub).
 */
const CIRCLES_LAYER_WIDTH = `calc(100dvh * ${CIRCLES_VIEW_W} / ${CIRCLES_COVER_H})`;
const CIRCLES_LAYER_HEIGHT = `calc(100dvh * ${CIRCLES_VIEW_H} / ${CIRCLES_COVER_H})`;
const CIRCLES_LAYER_TOP = `calc(${HUB_VIEWPORT_FRAC * 100}dvh - ${DISC_CY} * 100dvh / ${CIRCLES_COVER_H})`;

export default function MarketingPage() {
  return (
    <MarketingPageShell>
      {/* Tall scroll page; mid/lower field continues under the full 300vh. */}
      <div
        className="relative h-[300vh]"
        style={{ backgroundColor: FIELD_COLOR }}
      >
        {/* Soft neumorphic discs — original cover scale; hub-anchored. */}
        <div
          className="pointer-events-none absolute left-1/2 z-0 -translate-x-1/2"
          style={{
            top: CIRCLES_LAYER_TOP,
            width: CIRCLES_LAYER_WIDTH,
            height: CIRCLES_LAYER_HEIGHT,
          }}
        >
          <div className="absolute inset-0">
            <ConcentricCirclesBackground />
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

        {/* Hero + mind-map: black hub on innermost disc center. */}
        <main className="pointer-events-none relative z-[2]">
          <section className="relative h-dvh px-3 text-center sm:px-6 lg:px-8">
            <h1 className="pointer-events-auto absolute inset-x-3 top-[76px] z-[3] mx-auto max-w-[22ch] text-[32px] font-medium leading-[0.98] tracking-[-0.055em] text-[#1c2430] sm:inset-x-6 sm:top-[88px] sm:text-[44px] lg:inset-x-8 lg:top-[96px] lg:text-[54px]">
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
