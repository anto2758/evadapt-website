# Public narrative revision — 2 November 2026

Internal editorial provenance. Never publish this document or its Planban references.
The public copy is src/content/public-pages.json; the four pages import it and the eight Paper artboards use identical wording.

Sources read through Planban tools at board revision 519:
- Simulation environment built: b03-simulator-core-and-s0-physical-checks, Complete. This is an implementation milestone, not full scientific qualification.
- Early modelling/control components implemented: b09-adaptive-physics-aci-and-shared-icem-planner and b10-learned-residual-ensemble-and-causal-data-splits, Complete. Their technical methods, measurements and findings are excluded.
- Prototype work underway: b09r-semi-implicit-do-update-in-the-w0-integrator, In Progress. Public wording only mentions work to improve/check simulation performance.
- Industry collaboration is a future ambition, not a claim of a committed partner or deployment.

The parent group contains older summary text. Individual current item status and dated completion records take precedence for this public summary; no tracker state is edited.
No methods or findings are published. No internal board integration, links, task IDs, budgets, deadlines or results appear in public copy.

Execution ledger:
- Approved user plan is the specification; existing clean codex/website-preview branch is used in the separate website repository.
- Copy/layout changes add no runtime logic; verification uses the existing tests and responsive/browser checks, not new tests that mirror prose.
- Shared copy written; homepage source and canonical SVG preserved.
- Verification passed: production static build, TypeScript typecheck, 5 existing tests and 31 browser scenarios including desktop/mobile accessibility checks.
- All eight Paper artboards were reviewed for wrapping/clipping and checked against the shared copy. Research desktop line width was constrained for readability.
- A fresh independent reviewer found no Critical or Important issues and no prohibited disclosures. Review covered the final implementation, shared copy and exported assets.
- Deployment archive contains 81 public export files and excludes hosting configuration and internal provenance. Browser session expired. The first temporary FTPS attempt failed authentication; a later attempt authenticated and transferred several files before a timeout. A reusable Keychain-backed uploader now lives in scripts/deploy.py, with bounded retries, backups, per-file replacement and HTTPS verification. Its independent review found one retry edge case, corrected with a regression test. All 14 tests, typecheck and production build pass. The owner saved the existing hosting password with npm run deploy:setup. Publication then succeeded through the reusable script: 47 files uploaded and all 81 public export files verified byte-for-byte over HTTPS. Independent verification also passed for the custom 404 and HTTP-to-HTTPS redirect. Chrome navigation confirmed the live Approach, Research, Progress and simulation update. Keychain retrieval, FTPS authentication, encrypted transfers and per-file rename were exercised successfully against the real host. No hosting password was printed, stored in the repository or added to public assets.
