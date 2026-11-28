"use client";

import {
  CIRCLES_COVER_H,
  ConcentricCirclesBackground,
  FIELD_COLOR,
  VIEW_H as CIRCLES_VIEW_H,
  VIEW_W as CIRCLES_VIEW_W,
} from "@/components/concentric-circles-background";
import LightRays from "@/components/light-rays";

import { LabMindMap } from "./_components/lab-mind-map";
import { MarketingPageShell } from "./_components/marketing-page-shell";

/** Match prior cover scale: max(vw/W, dvh/coverH); taller than dvh so full discs fit. */
const CIRCLES_LAYER_HEIGHT = `max(calc(100vw * ${CIRCLES_VIEW_H} / ${CIRCLES_VIEW_W}), calc(100dvh * ${CIRCLES_VIEW_H} / ${CIRCLES_COVER_H}))`;

export default function MarketingPage() {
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
