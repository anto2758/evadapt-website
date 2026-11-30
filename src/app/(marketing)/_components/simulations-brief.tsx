import { BriefPage } from "./brief-page";

/** Shared Simulations brief — used by /simulations and legacy /tools. */
export function SimulationsBrief() {
  return (
    <BriefPage eyebrow="Product" title="Simulations" meta="In prototype">
      <p>
        We build synthetic worlds that behave like living processes — fermenters,
        drifts, faults — so controllers and world models can be stressed before
        they touch a real tank.
      </p>
      <p>
        The current stage is a simulation prototype (roadmap 01). Lab validation
        and pilot tanks come next. Simulations are a tool for safer iteration, not
        a substitute for plant judgment.
      </p>
    </BriefPage>
  );
}
