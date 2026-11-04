# Homepage motion preview

Approved scope: sync the current Paper colours and contrast, animate the homepage bioreactor story, add restrained homepage entrances and shared control feedback, verify locally, and leave production unchanged.

Implementation: preserve server-rendered content and native fragment links. Use CSS for controls and entrances, Motion for scoped SVG sequences, and a short desktop sticky stage. Mobile stays in document order. Reduced motion and unavailable JavaScript keep the completed static illustration and all copy readable.

Tasks:
- [x] Export approved Paper SVG styling and match neutral panels/buttons.
- [x] Add and verify stage selection, drawing sequences and reduced-motion fallback.
- [x] Add homepage entrances and shared menu open/close feedback.
- [x] Run typecheck, unit tests, production build, browser checks and visual review.

Review focus: rapid stage navigation; resizing during a menu transition; reduced-motion changes at runtime; direct fragment loads and browser history; content before hydration.

Implementation rulings: homepage motion only; shared CSS and canonical illustration necessarily reach other pages. Their page-specific choreography remains for the later rollout. Preserve content and SVG geometry. No deployment.

Verification ledger:
- Workspace: isolated native worktree, branch codex/homepage-motion-preview.
- Paper source freshly inspected: 01M6EC4F8241WVNF212ZCEBFQG, scene 1FL-0; orange #EE783C, strokes #0A0A0A at 1.35/2.25/2.8px.
- Baseline: 9 unit tests passed; new stage test failed on the baseline because the motion wrapper was absent.
- Fixed cancellation regression: Motion's SVG renderer could apply a queued dash attribute after cleanup. A new regression failed on the old build; value callbacks now write SVG attributes directly and restore them synchronously. The regression passes, including changes to the reduced-motion setting while animating.
- Final checks: typecheck, 9 unit tests, production static build, 68 responsive/browser scenarios with WCAG audits, theme suite, 5 contact tests, 30 story/menu scenarios, and focused motion tests passed.
- Motion tests cover canonical geometry parity, actual trace movement and completion, stage selection and fragment focus, runtime reduced motion, mobile overflow and no-JavaScript content.
- Visual review: 1440, 768, 390 and 320px; light/dark desktop and mobile. No clipping or horizontal overflow. High-contrast CTA surfaces invert in dark contexts for visibility.
- Desktop scroll sample: 150 frames, median 16.7ms, p95 16.8ms, none over 50ms. Local headless Chrome evidence only; not real-device performance certification.
- Final review: self-review (no subagent tool). Checked lifecycle cleanup, rapid stage selection, keyboard focus/inert menu, theme/reduced-motion changes and public copy preservation. No known blocking findings.
- Preview: http://127.0.0.1:4187/ ; start with PORT=4187 npm run preview after npm run build.
- Limits: full page-specific motion rollout, Safari/Firefox and real-device QA, and live deployment remain outside this homepage preview. Shared controls, palette and illustration styling also appear on the other preview routes.
