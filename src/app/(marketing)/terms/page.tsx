import type { Metadata } from "next";

import { BriefPage } from "../_components/brief-page";

export const metadata: Metadata = {
  title: { absolute: "Terms | Evadapt" },
  description: "Terms of use for the Evadapt website.",
  alternates: { canonical: "/terms" },
  openGraph: {
    title: "Terms | Evadapt",
    url: "/terms",
  },
};

export default function TermsPage() {
  return (
    <BriefPage
      title="Terms"
      lead="This site is provided by Evadapt for information about our work on adaptive control for living processes. Content may change as the product develops."
      sections={[
        {
          title: "Use of the site",
          body: (
            <p>
              You may browse and share public pages. Do not scrape, overload, or
              attempt to break the site. Product access, if offered later, will
              have its own agreement.
            </p>
          ),
        },
        {
          title: "No warranty",
          body: (
            <p>
              Marketing copy and demos are illustrative. They are not a guarantee
              of performance on any plant, batch, or process. Laboratory and
              pilot results depend on the specific setup.
            </p>
          ),
        },
        {
          title: "Contact",
          body: (
            <p>
              <a href="mailto:hello@evadapt.com">hello@evadapt.com</a> ·
              Copenhagen, Denmark.
            </p>
          ),
        },
      ]}
    />
  );
}
