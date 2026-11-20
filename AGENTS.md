<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Evadapt website

This repository is the public website preview, separate from BatchWise ML Lab.
- Public narrative: Explain industrial problems, intended capabilities and broad research foundations using the concepts already approved on the homepage. Publish manually curated, verified milestones and current activities. Keep selected papers, algorithms, exact system combinations, architecture, experiment configurations, evaluation procedures, findings, results, metrics, technical blockers, internal task names and deadlines private. Separate ambition, implemented components and validated capability. Use Planban through its tools for status verification; keep internal references out of public assets.
- Preserve the approved homepage introduction unless the owner requests a change.
- The canonical illustration is public/bioreactor.svg, exported from the current Paper homepage. Reuse it on Home and Approach; do not restore older raster renders.
- Use Next.js static export with trailing slashes for cPanel. Do not add server-only features without reviewing the hosting implications.
- Contact uses owner-approved mailto links to joao@evadapt.eu and a copy-address button. The website does not submit or store messages. Never claim a message was sent. Never add delivery/analytics requests or secrets without owner authorization.
- For owner-authorized publication from this Mac, use npm run deploy. It reads the existing hosting password from macOS Keychain, retries interrupted FTPS transfers and verifies live files. The owner runs npm run deploy:setup once; never place a password in source, command arguments, logs or chat.
- Verify npm run typecheck, npm test, npm run build. For interactive/responsive changes, run npm run test:browser against the built local preview. Browser tests use an isolated headless profile.
- Keep shared styles/components small, accessible and consistent with Paper. Preserve unrelated edits. Do not deploy, buy hosting or publish source as part of local preview work.

The current public product name is Evadapt. The repository folder and historical Paper exports retain the earlier BatchWise name. Use Evadapt in all visitor-facing content. The illustration and brand controls share the approved softened orange #EE783C. Keep the semantic orange token consistent across light/dark themes and SVG fills.

- Themes: preserve the System/Light/Dark selector, system default and preference key evadapt-theme. Use semantic colour tokens; keep text on orange #0A0A0A in both themes. Include /eu-first/ in route/theme checks. Contact drafts must never enter preference storage.

- The commercial story centres on diagnosing faults while the batch runs and recommending recovery actions grounded in process conditions (advise first, then earn autonomy; the operator stays in control), and on learning across batches. Reusable deployment is a longer-term supporting goal. Use only the owner-approved public founder biography; private CVs and project-source documents never belong in public assets. Subtle CSS link/menu motion and native story anchors are approved; respect reduced motion and keep content readable before hydration.

- Motion preview: GSAP ScrollTrigger/@gsap/react for the bounded, mobile-first bioreactor timeline; SplitText for shared heading reveals, DrawSVG/MotionPath for the reactor, vendored React Bits AnimatedContent for supporting sections and its StaggeredMenu entrance adapted in Header; CSS for control feedback. Keep native fragment destinations, all explanatory text and static illustrations usable without JavaScript. Respect runtime reduced-motion changes. Preserve the vendored license and document upstream adaptations. Deployment remains separate.

- Filled buttons, including the homepage opening CTA, use --orange / #EE783C with --on-orange / #0A0A0A in both themes. The header collaboration action uses charcoal/light theme-aware surfaces. The theme control is a transparent, outlined System/Light/Dark radio group with a sliding ink indicator; the menu control is plain and transparent. Current-phase panels use separate --phase-bg/--phase-fg tokens.
- The bioreactor illustration is black line work on --illustration-ground (paper in light, a #F2F0EB plate in dark) inside a hairline frame. Orange marks what changes: the liquid, the Adapt response lines and the Learn record; the oxygen trace stays black. Story stage links are text tabs with an orange underline on the selected stage. Labels (.eyebrow) are IBM Plex Mono uppercase; body text is ink at weight 450, never mid-grey. Inner pages share PageIntro (live label, title left, lead right), the .ledger/.ledgerRows layouts with .accentRule, PhaseTrack and the dark .closing; the current nav item is ink with an orange underline; secondary buttons use .buttonOutline. Never add emoji or emoji-capable arrow glyphs to public content; use the shared SVG Arrow component.
- Page motion: data-motion-group marks editorial, journal, commitment and invitation sequences. Home keeps the pinned story; Approach uses an unpinned animated walkthrough below 901px so its longer captions fit. Do not add overview illustrations before or after the main scroll story. Run npm run test:motion as well as the browser suite for these changes.
