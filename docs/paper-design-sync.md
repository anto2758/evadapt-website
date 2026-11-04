# Paper design sync — 4 November 2026

Published the approved Paper refinements to https://evadapt.eu/.

Design source: Evadapt — Website design, file 01M6EC4F8241WVNF212ZCEBFQG. Read current JSX and shared tokens before implementation. The shared orange is #E0643C.

## Delivered

- Simplified homepage opening: primary collaboration action before the introduction on mobile; removed the entire When conditions change block and redundant research-question list.
- Preserved the homepage introduction exactly. Canonical bioreactor SVG geometry and strokes are identical; only three orange valve fills changed to match the shared surface.
- Current phase is explicit: Building the prototype, with a charcoal prototype-development panel in light mode and an inverted light panel in dark mode. Foundation in use and future industry collaboration remain distinct.
- Added the approved founder introduction to Home; brought founder identity and direct email into the collaboration opening, with the concrete-challenge invitation.
- Merged Approach principles into the conceptual bioreactor captions. Retained original traces and simulation/industrial-validation qualifications.
- Research has a focused reading column; Progress has concise stage summaries and a journal section; EU first has a charcoal commitment band. Public update typography and shared navigation/contact typography match the design direction.
- Native story anchors now show the selected stage; all explanatory text remains visible without JavaScript. Stage feedback is 180ms; link feedback is 140ms. Reduced-motion fallbacks remain. The equipment illustration is static.
- No fresh research findings or progress refresh were published. Existing curated stages and the 2 November review date are retained. No internal board connection, methods, metrics or task details were added to public assets.

## Verification

- npm run typecheck: passed.
- npm test: 9 deployment tests passed.
- npm run build: production static export passed.
- npm run test:browser: 68 responsive/browser scenarios passed, including all eight routes at 1440, 768, 390 and 320px in both themes and WCAG audits at desktop/mobile. Theme behaviour checks passed; 5 direct-contact tests and 30 focused story/menu scenarios passed.
- Reviewed production screenshots for Home, Approach, Research, Progress, public update, Build with us and EU first; checked mobile and dark examples.
- Exact source comparisons passed for the unchanged introduction and SVG geometry.
- npm run deploy: succeeded through the existing Keychain-backed FTPS script. 60 files uploaded; all 87 current public files verified byte-for-byte over HTTPS. Initial deployment run 20261104T171031065968Z. Final theme-contrast deployment 20261104T171432932938Z uploaded 51 files and verified all 87 public files again. The full browser suite passed after the contrast adjustment; independent live checks were rerun successfully on the final deployment.
- Independent live Chrome checks: 32 route/theme/viewport combinations passed (8 routes, light/dark, 1440/320px), plus selected story stages, mobile-menu Escape/focus, theme persistence, direct-email links, HTTPS redirect and custom 404. No client errors or horizontal overflow.
- Live report/screenshots: /Users/joaopedrogoncalves/.codex/visualizations/2026/11/02/01a19c9d-d986-7ee0-a32b-ef2dfc6e3747/evadapt-live-paper-sync/.

No new dependencies, hosting settings or contact delivery behaviour. Browser validation used isolated Chrome; Safari/Firefox and physical-device checks were not run.
