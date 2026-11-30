import type { Metadata } from "next";

import { SimulationsBrief } from "../_components/simulations-brief";

/**
 * Legacy path from earlier nav (`/tools`). Same brief as /simulations so
 * static export stays multipage-friendly without a server redirect.
 */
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

export default function ToolsPage() {
  return <SimulationsBrief />;
}
