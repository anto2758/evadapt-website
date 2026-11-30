import type { Metadata } from "next";

import { BriefPage } from "../_components/brief-page";

export const metadata: Metadata = {
  title: { absolute: "World models | Evadapt" },
  description:
    "World models anchored to plant ground truth — calibrated readings, honest yield.",
  alternates: { canonical: "/world-models" },
  openGraph: {
    title: "World models | Evadapt",
    url: "/world-models",
  },
};

export default function WorldModelsPage() {
  return (
    <BriefPage eyebrow="Product" title="World models" meta="In development">
      <p>
        A world model should stay true to the floor. Ours are meant to track live
        signals, respect calibration, and stay useful when the batch drifts — not
        only on tidy training runs.
      </p>
      <p>
        We anchor sensors to ground truth so readings do not slide away from the
        plant. Recalibration is against real tanks, not synthetic averages.
      </p>
    </BriefPage>
  );
}
