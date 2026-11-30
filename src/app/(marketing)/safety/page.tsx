import type { Metadata } from "next";

import { BriefPage } from "../_components/brief-page";

export const metadata: Metadata = {
  title: { absolute: "Safety | Evadapt" },
  description:
    "Human gates, early warning, and operators in control — how Evadapt keeps runs safer.",
  alternates: { canonical: "/safety" },
  openGraph: {
    title: "Safety | Evadapt",
    url: "/safety",
  },
};

export default function SafetyPage() {
  return (
    <BriefPage eyebrow="Product" title="Safety" meta="Design principle">
      <p>
        Nothing ships without a human gate. The system can propose; the plant
        decides. Pause, edit, or refuse in one step — supervision stays with the
        people who know the process.
      </p>
      <p>
        Early warning watches live signals for slow drift while there is still
        time to act. Alerts carry context, not noise, so operators can intervene
        before a batch is lost.
      </p>
    </BriefPage>
  );
}
