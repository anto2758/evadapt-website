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
    <BriefPage
      title="World models"
      lead="A world model should stay true to the floor — track live signals, respect calibration, and stay useful when the batch drifts, not only on tidy training runs."
      sections={[
        {
          title: "Ground truth",
          body: (
            <p>
              We anchor sensors to plant ground truth so readings do not slide
              away from the tanks. Recalibration is against real vessels, not
              synthetic averages.
            </p>
          ),
        },
        {
          title: "Drift and yield",
          body: (
            <p>
              Models are meant to stay honest when the process moves — slow
              drift, noisy sensors, uneven yield — so operators can trust what
              they see before they act.
            </p>
          ),
        },
      ]}
    />
  );
}
