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
    <BriefPage eyebrow="Legal" title="Privacy" meta="Nov 2026">
      <p>
        Evadapt is built local-first. Process and batch data stay on your machines,
        or on EU servers you control when a shared lab is required. We do not train
        models on your plant data.
      </p>

      <h2>This website</h2>
      <p>
        The marketing site collects only what a normal visit needs: basic server
        logs (IP, user agent, path) and any details you send when you email us.
        We do not run advertising trackers or sell personal data.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about privacy:{" "}
        <a href="mailto:hello@evadapt.com">hello@evadapt.com</a>. We are based in
        Copenhagen, Denmark.
      </p>
    </BriefPage>
  );
}
