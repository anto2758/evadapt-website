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

function SectionNode() {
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

export type BriefSection = {
  /** Content-topic heading — not a date or “Legal · …” milestone. */
  title: string;
  body: ReactNode;
};

type BriefPageProps = {
  /** Page title — sentence case, e.g. "Privacy". */
  title: string;
  /** Short lead under the title. */
  lead?: string;
  /** Topic sections — each gets stem/node chrome. */
  sections: BriefSection[];
};

/**
 * Content page: quiet page title, then stem/node dark chrome as section UI.
 * Sections are page topics — not roadmap timeline milestones.
 */
export function BriefPage({ title, lead, sections }: BriefPageProps) {
  return (
    <MarketingPageShell>
      <article className="relative z-[3] px-6 pb-24 pt-28 sm:px-10 sm:pb-32 sm:pt-32 lg:px-16 lg:pt-36">
        <div className="mx-auto max-w-[640px]">
          <header className="mb-12 sm:mb-14">
            <h1 className="m-0 text-[28px] font-medium tracking-[-0.03em] text-[#1c2430] sm:text-[32px]">
              {title}
            </h1>
            {lead ? (
              <p className="m-0 mt-4 max-w-[52ch] text-[15px] leading-relaxed tracking-[-0.01em] text-[#5a6b7d] sm:text-[16px]">
                {lead}
              </p>
            ) : null}
          </header>

          <ol className="m-0 flex list-none flex-col p-0">
            {sections.map((section, i) => {
              const isLast = i === sections.length - 1;
              return (
                <li
                  key={section.title}
                  className="relative flex gap-5 last:pb-0"
                  style={{ paddingBottom: isLast ? 0 : undefined }}
                >
                  <div className="relative flex w-11 shrink-0 flex-col items-center self-stretch">
                    <SectionNode />
                    {!isLast ? (
                      <span
                        aria-hidden="true"
                        className="mt-0 w-[5px] min-h-[2.5rem] flex-1 overflow-hidden rounded-full bg-gradient-to-b from-[#e8eef5] to-[#d5deea]"
                        style={{ boxShadow: CHROME_SHADOW }}
                      >
                        <span
                          className="block h-full w-full rounded-full bg-[#202020]"
                          style={{ boxShadow: DARK_FACE_SHADOW }}
                        />
                      </span>
                    ) : (
                      <span
                        aria-hidden="true"
                        className="mt-0 block h-8 w-[5px] shrink-0 rounded-full bg-gradient-to-b from-[#e8eef5] to-[#d5deea]"
                        style={{ boxShadow: CHROME_SHADOW }}
                      >
                        <span
                          className="block h-full w-full rounded-full bg-[#202020]"
                          style={{ boxShadow: DARK_FACE_SHADOW }}
                        />
                      </span>
                    )}
                  </div>

                  <div
                    className={`flex min-w-0 flex-1 flex-col gap-3 pt-2 ${
                      isLast ? "pb-0" : "pb-12 sm:pb-14"
                    }`}
                  >
                    <h2 className="m-0 text-[18px] font-medium tracking-[-0.02em] text-[#1c2430] sm:text-[20px]">
                      {section.title}
                    </h2>
                    <div className="flex flex-col gap-3 text-[15px] leading-relaxed tracking-[-0.01em] text-[#5a6b7d] sm:text-[16px] [&_a]:text-[#1c2430] [&_a]:underline [&_a]:decoration-[#c5d0dc] [&_a]:underline-offset-2 [&_a]:transition-colors hover:[&_a]:decoration-[#1c2430] [&_p]:m-0 [&_ul]:m-0 [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-2 [&_ul]:pl-5">
                      {section.body}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </article>
      <SiteFooter />
    </MarketingPageShell>
  );
}
