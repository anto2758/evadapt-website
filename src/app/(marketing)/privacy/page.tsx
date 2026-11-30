import type { Metadata } from "next";

import { BriefPage } from "../_components/brief-page";

export const metadata: Metadata = {
  title: { absolute: "Privacy | Evadapt" },
  description:
    "How Evadapt handles site visits and process data — local-first, EU residency when shared.",
  alternates: { canonical: "/privacy" },
  openGraph: {
    title: "Privacy | Evadapt",
    url: "/privacy",
  },
};

export default function PrivacyPage() {
  return (
    <BriefPage
      title="Privacy"
      lead="Evadapt is built local-first. Process and batch data stay on your machines, or on EU servers you control when a shared lab is required."
      sections={[
        {
          title: "Plant data",
          body: (
            <p>
              We do not train models on your plant data. Shared labs stay on
              infrastructure you control in the EU when local machines are not
              enough.
            </p>
          ),
        },
        {
          title: "This website",
          body: (
            <p>
              The marketing site collects only what a normal visit needs: basic
              server logs (IP, user agent, path) and any details you send when
              you email us. We do not run advertising trackers or sell personal
              data.
            </p>
          ),
        },
        {
          title: "Contact",
          body: (
            <p>
              Questions about privacy:{" "}
              <a href="mailto:hello@evadapt.com">hello@evadapt.com</a>. We are
              based in Copenhagen, Denmark.
            </p>
          ),
        },
      ]}
    />
  );
}
