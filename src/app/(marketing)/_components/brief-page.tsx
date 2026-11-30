"use client";

import type { ReactNode } from "react";

import { MarketingPageShell } from "./marketing-page-shell";
import { SiteFooter } from "./site-footer";

/** Exact layered face shadow from hub dark squares / roadmap nodes. */
const DARK_FACE_SHADOW = [
  "0 2px 4px rgba(0, 0, 0, 0.15)",
  "0 10px 20px rgba(0, 0, 0, 0.08)",
  "0 4px 6px rgba(0, 0, 0, 0.16)",
  "0 1px 2px rgba(0, 0, 0, 0.2)",
  "0 20px 40px rgba(0, 0, 0, 0.06)",
  "0 0.5px 1px rgba(0, 0, 0, 0.25)",
].join(", ");

/** Outer chrome — same family as `.lab-map-card-shell` / roadmap nodes. */
const CHROME_SHADOW = [
  "0 0.5px 1px rgba(0, 0, 0, 0.02)",
  "0 2.5px 5px rgba(0, 0, 0, 0.04)",
  "0 1px 1.5px rgba(0, 0, 0, 0.04)",
  "0 0.25px 0.5px rgba(0, 0, 0, 0.05)",
  "0 5px 10px rgba(0, 0, 0, 0.03)",
].join(", ");

function BriefNode() {
  return (
    <span
      aria-hidden="true"
      className="relative z-[2] block h-11 w-11 shrink-0 rounded-[12px] p-[3px]"
      style={{ boxShadow: CHROME_SHADOW }}
    >
      <span
        className="absolute inset-0 rounded-[12px]"
        style={{
          background:
            "linear-gradient(#ffffff, #ffffff) padding-box, linear-gradient(180deg, #f5f5f5 0%, #eaeaea 100%) border-box",
          border: "1px solid transparent",
          boxShadow: CHROME_SHADOW,
        }}
      />
      <span
        className="relative flex h-full w-full items-center justify-center rounded-[9px]"
        style={{ background: "#202020", boxShadow: DARK_FACE_SHADOW }}
      >
        <span className="block h-2 w-2 rounded-full bg-white/90" />
      </span>
    </span>
  );
}

type BriefPageProps = {
  /** Quiet section label — sentence case, e.g. "Legal". */
  eyebrow: string;
  /** Page title — sentence case. */
  title: string;
  /** Optional meta line under the title (date, status). */
  meta?: string;
  children: ReactNode;
};

/**
 * Short content page in roadmap stem/node chrome: dark face tile, drop stem,
 * quiet type. Used for Privacy, Terms, and product brief pages.
 */
export function BriefPage({ eyebrow, title, meta, children }: BriefPageProps) {
  return (
    <MarketingPageShell>
      <article className="relative z-[3] px-6 pb-24 pt-28 sm:px-10 sm:pb-32 sm:pt-32 lg:px-16 lg:pt-36">
        <div className="mx-auto max-w-[640px]">
          <div className="flex flex-col items-start">
            <BriefNode />
            <span
              aria-hidden="true"
              className="ml-[17px] mt-0 block h-10 w-[5px] shrink-0 rounded-full bg-gradient-to-b from-[#e8eef5] to-[#d5deea]"
              style={{ boxShadow: CHROME_SHADOW }}
            >
              <span
                className="block h-full w-full rounded-full bg-[#202020]"
                style={{ boxShadow: DARK_FACE_SHADOW }}
              />
            </span>

            <div className="flex flex-col gap-3 pt-1">
              <p className="m-0 text-[12px] font-medium tracking-[-0.01em] text-[#7a8a9c]">
                {eyebrow}
                {meta ? (
                  <>
                    <span className="mx-1.5 text-[#b0bcc9]">·</span>
                    {meta}
                  </>
                ) : null}
              </p>
              <h1 className="m-0 text-[28px] font-medium tracking-[-0.03em] text-[#1c2430] sm:text-[32px]">
                {title}
              </h1>
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-5 text-[15px] leading-relaxed tracking-[-0.01em] text-[#5a6b7d] sm:mt-12 sm:text-[16px] [&_a]:text-[#1c2430] [&_a]:underline [&_a]:decoration-[#c5d0dc] [&_a]:underline-offset-2 [&_a]:transition-colors hover:[&_a]:decoration-[#1c2430] [&_h2]:m-0 [&_h2]:mt-2 [&_h2]:text-[18px] [&_h2]:font-medium [&_h2]:tracking-[-0.02em] [&_h2]:text-[#1c2430] [&_p]:m-0 [&_ul]:m-0 [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:pl-5">
            {children}
          </div>
        </div>
      </article>
      <SiteFooter />
    </MarketingPageShell>
  );
}
