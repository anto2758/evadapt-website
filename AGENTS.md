<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Evadapt website

This repository is the public website preview, separate from BatchWise ML Lab.
- Public narrative: Explain industrial problems, intended capabilities and broad research foundations using the concepts already approved on the homepage. Publish manually curated, verified milestones and current activities. Keep selected papers, algorithms, exact system combinations, architecture, experiment configurations, evaluation procedures, findings, results, metrics, technical blockers, internal task names and deadlines private. Separate ambition, implemented components and validated capability. Use Planban through its tools for status verification; keep internal references out of public assets.
- Preserve the approved homepage introduction unless the owner requests a change.
- Owner decisions (25 Nov 2026): headline "The intelligence that rescues fermentation batches."; one CTA label "Talk to us"; both co-founders (João Pedro Gonçalves, Anton Lienhøft Larsen) with deck photos; Research merged into Approach (/research/ redirects); public target quarters on Progress (Q1/Q2/Q3 2027); Scaleway named on EU first; search indexing on; no booking link for now. The Approach decision figure is the public version of the Paper board "How Evadapt decides": never add model, algorithm or file names, internal limits or known issues from that board.
- The canonical illustration is public/bioreactor.svg, exported from the current Paper homepage. Reuse it on Home and Approach; do not restore older raster renders.
- Use Next.js static export with trailing slashes for cPanel. Do not add server-only features without reviewing the hosting implications.
- Contact uses owner-approved mailto links to joao@evadapt.eu and a copy-address button. The website does not submit or store messages. Never claim a message was sent. Never add delivery/analytics requests or secrets without owner authorization.
- For owner-authorized publication from this Mac, use npm run deploy. It reads the existing hosting password from macOS Keychain, retries interrupted FTPS transfers and verifies live files. The owner runs npm run deploy:setup once; never place a password in source, command arguments, logs or chat.
- Verify npm run typecheck, npm test, npm run build. For interactive/responsive changes, run npm run test:browser against the built local preview. Browser tests use an isolated headless profile.
- Keep shared styles/components small, accessible and consistent with Paper. Preserve unrelated edits. Do not deploy, buy hosting or publish source as part of local preview work.

The current public product name is Evadapt. The repository folder and historical Paper exports retain the earlier BatchWise name. Use Evadapt in all visitor-facing content. The illustration and brand controls share the approved softened orange #EE783C. Keep the semantic orange token consistent across light/dark themes and SVG fills.

- Themes: preserve the System/Light/Dark selector, system default and preference key evadapt-theme. Use semantic colour tokens; keep text on orange #0A0A0A in both themes. Include /eu-first/ in route/theme checks. Contact drafts must never enter preference storage.

- The commercial story centres on diagnosing faults while the batch runs and recommending recovery actions grounded in process conditions (advise first, then earn autonomy; the operator stays in control), and on learning across batches. Reusable deployment is a longer-term supporting goal. Use only the owner-approved public founder biography; private CVs and project-source documents never belong in public assets. Subtle CSS link/menu motion and native story anchors are approved; respect reduced motion and keep content readable before hydration.

- Design system: "Evadapt Field Instrument" (https://claude.ai/artifact/GCc5DmKQ2bLo513FBzxoFE), built from Refero research (primary reference Agility Robotics). Read its README before design work. The site must never look AI-made: run its human-made check before shipping.

- Buttons are equipment keys: IBM Plex Mono 14px, weight 500, uppercase, 0.06em. Filled keys use --orange / #EE783C with --on-orange / #0A0A0A in both themes; hover underlines the label and moves nothing. The header action uses --phase-bg/--phase-fg (ink on paper). Orange appears only on the primary key, the active nav underline, inside drawings and the story tabs; --signal is the focus ring and the one live/current marker. The theme control is a transparent, outlined System/Light/Dark radio group with a sliding ink indicator; the menu control is plain and transparent.
- The bioreactor illustration is ink line work on --paper inside a --line-strong hairline frame, in both themes (CSS recolours the #0A0A0A strokes). Orange marks what changes: the liquid, the Adapt response lines and the Learn record. Labels (.eyebrow) are IBM Plex Mono 500 uppercase; body text is ink at weight 400; all headings weight 500, at most five sizes (80/56/36/28/20). Inner pages share PageIntro, the .ledger/.ledgerRows layouts with .accentRule (a 2px ink rule, no orange tick), PhaseTrack and the .closing band. No cards, shadows, gradients or rounded corners. Never add emoji or emoji-capable arrow glyphs to public content; use the shared SVG Arrow component.
- Motion: respect reduced motion; content stays complete and readable before hydration and without JavaScript. Run npm run test:motion as well as the browser suite for motion changes.
- Owner decisions (26 Nov 2026): the pitch deck is fixed; where the deck and the site differ, only the site changes. Both co-founders built the prototype. Do not say whether Evadapt recommends one move or a ranked list. Lab work and DTU have not started.
