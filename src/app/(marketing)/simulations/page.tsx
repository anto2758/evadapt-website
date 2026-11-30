import type { Metadata } from "next";

import { SimulationsBrief } from "../_components/simulations-brief";

export const metadata: Metadata = {
  title: { absolute: "Simulations | Evadapt" },
  description:
    "Synthetic worlds for living processes — Evadapt’s simulation prototype stage.",
  alternates: { canonical: "/simulations" },
  openGraph: {
    title: "Simulations | Evadapt",
    url: "/simulations",
  },
};

export default function SimulationsPage() {
  return <SimulationsBrief />;
}
