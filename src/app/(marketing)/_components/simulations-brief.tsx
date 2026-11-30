import { BriefPage } from "./brief-page";

/** Shared Simulations brief — used by /simulations and legacy /tools. */
export function SimulationsBrief() {
  return (
    <BriefPage
      title="Simulations"
      lead="Synthetic worlds that behave like living processes — fermenters, drifts, faults — so controllers and world models can be stressed before they touch a real tank."
      sections={[
        {
          title: "Why simulate",
          body: (
            <p>
              Simulations are a tool for safer iteration. They let us rehearse
              faults and control loops without risking a batch — not a substitute
              for plant judgment.
            </p>
          ),
        },
        {
          title: "Prototype stage",
          body: (
            <p>
              The current stage is a simulation prototype. Lab validation and
              pilot tanks come next on the product roadmap.
            </p>
          ),
        },
      ]}
    />
  );
}
