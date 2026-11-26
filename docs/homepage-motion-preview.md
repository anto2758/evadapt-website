> **Status (26 Nov 2026):** the SplitText headings, section fade-ups (AnimatedContent) and bookend illustrations described below were removed and should not come back. Current motion: the bioreactor story, a sliding story-tab bar, key presses, a still header between pages, and diagrams that draw once on entry (Progress track, Approach decision loop) via `DrawOnce`.

# Homepage motion preview

Approved scope: preserve the current Paper colours, contrast and copy; animate the homepage bioreactor story; add shared heading and menu motion across the preview pages; strengthen the progress and closing entrances. Verify locally and leave production unchanged.

Current implementation (v6): GSAP SplitText provides responsive masked headings across pages; DrawSVG and MotionPath add line drawing and a travelling incident record; the existing navigation uses the React Bits staggered entrance. GSAP ScrollTrigger/@gsap/react coordinates a bounded scroll-linked bioreactor story on phones, tablets and desktop. React Bits AnimatedContent supplies supporting section reveals; CSS supplies control feedback. The old Motion dependency and custom observer/camera implementation have been removed. Reduced motion, short screens and unavailable JavaScript keep the static narrative. Earlier iterations below are retained as history; see docs/mobile-motion-implementation.md for the current design and verification.

Tasks:
- [x] Export approved Paper SVG styling and match neutral panels/buttons.
- [x] Add and verify stage selection, drawing sequences and reduced-motion fallback.
- [x] Add homepage entrances and shared menu open/close feedback.
- [x] Run typecheck, unit tests, production build, browser checks and visual review.

Review focus: rapid stage navigation; resizing during a menu transition; reduced-motion changes at runtime; direct fragment loads and browser history; content before hydration.

Implementation rulings: the latest approval includes shared heading motion across pages, Progress milestones and the shared footer. Preserve content and canonical SVG geometry. The additional moving record only exists in the enhanced Learn frame. No deployment or Paper changes. Older scope statements below describe earlier iterations.

First preview verification (superseded visually after owner review):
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


Scroll-story revision

The owner found the first preview effectively static. The previous sticky layout only ran at 1100px wide and 760px tall; its brief trace animations and small entrances did not create visible progression.

- The story now holds an enlarged illustration beside three chapters. Native scrolling continuously pans across the approved geometry, with short pauses on each vessel. It runs from 701px wide and 560px tall; phones and shorter windows retain the stacked/static layout. No wheel interception or added dependencies.
- Larger masked headline entrance, distinct editorial/title/list entrances, and mobile illustration reveals. Text remains fully opaque for contrast. Copy, canonical geometry and liquid levels are unchanged.
- Native stage links still update the fragment and move focus. Runtime reduced motion clears camera transforms and trace animation, restoring the complete static panorama. JavaScript-disabled pages retain the content and native anchors.
- Corrected competing static/animated active-stage styles and kept the incident-record label within the camera frame.
- Verified typecheck, 9 unit tests, static production build, 68 responsive/browser scenarios with WCAG audits, theme suite, 5 contact checks and 30 story/menu scenarios. Focused motion tests now verify over 200px of camera travel between stages at 1440/900px, intermediate scroll positions, a single filled stage control, geometry parity and reduced-motion cleanup.
- Captured and inspected stage framing at 1440, 900, 768, 390 and 320px. Screenshots and camera coordinates are in the local motion-preview/v2 artifact folder. Video capture was unavailable because the Playwright FFmpeg binary is not installed; no recording dependency was added.
- Preview remains local at http://127.0.0.1:4187/. No deployment, Safari/Firefox checks or physical-device testing.

Reference-led refinement

Implemented the owner-approved refinement plan after reviewing Mistral, Apple AirPods, Linear and HyLight in Chrome. Retained the approved editorial direction, orange, homepage introduction and SVG geometry.

- Opening and closing panoramas now frame Detect → Adapt → Learn. The existing illustration narrows into the left column during the chapters, then opens before the research section enters. Camera transforms and clipping follow native scrolling; the explanatory text remains in document order.
- Stage selection follows the visible chapter without the former one-second lock. SVG sequences start once the camera settles: feed/aeration before the recovery trace, then the learning connection before the later-batch trace. Reverse scrolling and repeated stage links remain usable.
- Labels stay at a readable 14px in the animated view. Overview captions sit below the equipment; the legend is one plain-language line. Reduced motion restores the full static illustration and original SVG attributes.
- The headline enters over 700ms with an 80ms line stagger; the introductory paragraph stays stationary. Progress items stagger by 80ms, the founder heading moves only 12px, and the closing heading has one masked entrance. Phone illustrations use a shorter 700ms reveal.
- Fixed an observed text/frame overlap in short windows by deriving entry timing from the actual text and frame geometry. Fixed dark-mode legend contrast with an explicit paper surface. Final self-review also found that the unpinned horizontal layout selected the wrong stage: a regression failed before the fragment-based selection fix.
- Regression coverage includes opening/closing overview, continuous intermediate camera positions, short-window overlap, rapid forward/reverse scrolling, native fragment focus, unpinned stage links, SVG geometry parity, runtime reduced motion and no-JavaScript content.
- Final review: self-review (no subagent tool available). No dependency, hosting, public research-content or contact-behaviour changes. Safari, Firefox, physical-device testing, Paper updates and deployment remain outside this local homepage-preview revision.
- Final verification passed: `npm run typecheck`, 9 unit tests, production static build, 68 responsive/browser scenarios with WCAG audits, theme suite, 5 contact checks, 30 story/menu scenarios and `npm run test:motion`. Sampled the entire scroll sequence for text/frame collisions at 1440×1000, 900×900, 768×900 and 900×560; no overlaps remained. Verified overview-label bounds in light/dark themes. Current visual evidence is in the local `motion-preview/v3-final` artifact folder.


Library-based mobile revision — 2026-11-04

- Installed GSAP 3.15.1 and @gsap/react 2.1.2. Removed unused Motion. Vendored the TypeScript/plain-CSS React Bits AnimatedContent at revision 4dc7b5b7772e1217c8fb8d2a7aa074302180e5b4, with its license and a public third-party notice. No Tailwind, Lenis or Rive dependency.
- One bounded 290svh story with a 100svh sticky composition. Phone/portrait-tablet captions sit beneath the illustration; desktop captions sit beside it. Scroll position advances, holds and reverses the chapter sequence. Static canonical geometry and liquid levels are unchanged.
- Adapt animates operating inputs before the oxygen trace; Learn shows the incident record and subsequent batch. Native destination URLs, modified clicks, focus, history and direct fragment entry are retained.
- React Bits supplies section movement and staggered entrances. Local upstream patches preserve visible server markup, full-contrast text and runtime reduced-motion cleanup. No competing custom observer remains.
- Regressions caught and fixed: hidden continuous scene on mobile (old build failed), narrow captions from inherited three-column CSS, hidden captions after runtime reduced-motion changes, an empty frame at chapter boundaries, and faded offscreen text failing contrast checks.
- Review: 320/390px phone, 768px tablet and 1440px desktop chapter screenshots; light/dark responsive checks. The tablet story now uses a portrait composition. Artifacts: local motion-preview/v4 folder.
- Design-skill inspector: zero failures with explicit owner-constraint exceptions for the approved orange/dark palette, existing editorial rules, phase label, SVG-only imagery and approved three-line mobile headline. Existing type-scale count is retained; no footage was added because the approved synthetic concept illustration is the subject, not real-plant footage. Increased new small annotations to 13px and removed excessive tablet heading wrapping.
- Self-review: concept remains explicit; public homepage introduction and research copy unchanged; no source images, secrets, technical findings or project documents added to public assets.
- Preview endpoints: http://127.0.0.1:4187/ and http://192.168.1.77:4188/ (same Wi-Fi, Mac awake). LAN URL returned HTTP 200.
- Limits: Chrome desktop/phone emulation, not physical iPhone/Safari testing. No Paper update or live deployment.

Final checks for this revision: `npm run typecheck`, 9 unit tests, production static build, 68 responsive/WCAG scenarios, theme suite, 5 contact checks, 30 story/menu scenarios, and `npm run test:motion` passed. No live deployment was performed.


Full motion pass — v5 (4 November 2026)

Implemented all five approved recommendations with the existing GSAP dependency:
- PageMotion applies SplitText line masks to headings across routes, with autoSplit for responsive wrapping and original markup restored for reduced motion. Removed competing headline CSS and duplicate heading entrance wrappers.
- The orange reactor panel expands from 84% to full size before the sticky story begins; no Flip dependency or layout reparenting was needed.
- DrawSVG draws response inputs before the recovering oxygen trace. Adapt bubbles travel farther. MotionPath carries a small record along the existing connection into the later batch; the approved static SVG and all liquid levels remain unchanged.
- Header adapts the React Bits StaggeredMenu item entrance, retaining the existing links, focus cycle, Escape, inert state, responsive behaviour and short-screen navigation. Attribution remains alongside the vendored license and public notice.
- Current-phase rows have a stronger entrance; the invitation and footer move into place with scrolling. No opacity reduction on body copy, smooth-scroll replacement or new network dependency.

Verification: typecheck, 9 unit tests, static build, 68 responsive/WCAG scenarios, theme checks, 5 contact checks and 30 navigation/story scenarios passed. Focused motion checks pass at 320, 390, 768 and 1440px, including visible DrawSVG length advance/hold/reverse, incident-record movement/reversal, panel expansion, chapter continuity, canonical geometry, fragments/history/focus, resize and runtime reduced motion. Additional assertions cover shared heading masks, staggered menu movement, current-phase entrance and closing movement. Navigation tests were repeated after the final menu mask adjustment.

Visual review: captured all three reactor chapters at four widths; inspected phone Learn and desktop Adapt, phone hero/progress/research and dark desktop closing. Captions fit, linework remains readable, and no horizontal overflow was measured. The design inspector reports 0 failures and 3 warnings: existing warm dark-theme text, existing type-size variety, and no video. These are retained deliberately to preserve the approved palette/type hierarchy and conceptual illustration rather than imply filmed industrial deployment. Screenshots: local motion-preview/v5 artifact folder.

The trace regression initially failed because it measured the old manual dash offset; DrawSVG changes visible dash length instead. The revised test measures actual visible length and retains the same advance/hold/reverse requirements. The menu timing test now waits for the heading entrance to settle and samples the menu while opening, avoiding a completed animation being mistaken for a missing one.

Preview: desktop http://127.0.0.1:4187/?preview=gsap-v5 ; phone http://192.168.1.77:4188/?preview=gsap-v5 on the same Wi-Fi while the Mac remains awake. LAN endpoint verified HTTP 200. No live deployment, Paper edit, physical iPhone, Safari or Firefox test.


Remaining-page completion and orange controls — v6 (4 November 2026)

Completed the previously deferred rollout in the preview. PageMotion now coordinates editorial groups for Research and the public update, journal date/narrative/action for Progress, opposing entrances for EU commitments, and founder/collaboration groups on Build with us. Native CSS page transitions were verified in Chrome through actual pageswap/pagereveal events with active ViewTransition objects.

Home and desktop Approach have overview bookends outside the bounded pinned story, retaining existing chapter timing, direct links and history. Approach's longer text initially squeezed its phone drawing to 92px at 320×667; the final version uses full-size scroll-linked drawings with their complete explanatory text below 901px. No copy was shortened or hidden to make the pin fit. Reduced motion and no JavaScript keep the static narrative.

Every button, story control and theme/menu control uses the illustration orange #EE783C and near-black #0A0A0A in both themes, including hover. The current-phase panel retains its separate semantic colours. Active story controls use a plain dark bottom border. Decorative arrow glyphs were replaced with the shared SVG Arrow; rendered text is tested for extended pictographic characters, regional indicators and emoji presentation/keycap selectors across all public pages including privacy and 404.

Consolidated typography into caption 14, control 16, body 18, lead 20, subheading 28 and section heading 40px roles, plus responsive display type and wordmark exceptions. The inspector measures seven sizes on the desktop homepage (14/16/18/20/28/40/88), down from sixteen in v5. The final inspection has zero failures and one warning for no video; the approved conceptual illustration remains the honest visual asset.

Paper: updated button/control samples across the existing file, plus Story states & motion on Website pages. Replaced outdated timing notes with the actual page treatments and added an annotated overview-bookend reference. Reviewed the specification section, overview, selected-stage samples, mobile contact and mobile header for spacing, hierarchy, contrast, alignment and clipping. The mobile menu needed a Frame around its text for its orange surface to render correctly. Working indicators released. Paper records static states and timing, not playable motion.

Verification: typecheck, nine unit tests and static build passed. The full 68-scenario responsive/WCAG suite, theme suite, five contact cases, 30 story/menu cases and existing motion checks passed. New preview-completion checks cover orange controls in both themes, emoji-free content, section movement, runtime reduced motion, overview order, native transitions and the Approach mobile walkthrough. The initial v5 baseline failed the emoji check; later tests exposed a locator selecting a hidden overview instead of the static scene, corrected by scoping the existing panorama check to the story. The new checks now run under npm run test:motion.

Visual evidence: motion-preview/v6 in this chat's visualization folder. Captured all six main pages at 320, 390, 768 and 1440px; story captions stay within the pinned stage and no horizontal overflow or client errors were measured. Reviewed light mobile opening/Approach/collaboration, dark desktop EU-first, the inspector's dark desktop fold and mobile scroll sheet. Button text remains high contrast; the existing headline wrapping and introduction are preserved.

Preview endpoints: http://127.0.0.1:4187/?preview=v6 and http://192.168.1.77:4188/?preview=v6. LAN endpoint returned HTTP 200. No deployment. Physical iPhone/Safari/Firefox testing remains outstanding; desktop emulation cannot establish real-device performance.

Owner correction — v7 (4 November 2026)

Removed the added overview illustrations before and after the main scroll story, including their wrappers, animation setup and unused styles. Home and Approach retain their existing main story and static/reduced-motion fallback.

Restored the opening treatments: transparent theme/menu controls and charcoal collaboration buttons in the header and homepage opening, with light surfaces in dark mode. Lower-page buttons and story controls retain illustration orange. The newer SVG icons, page motion and type scale remain intact. Updated guidance and existing regressions to encode these exceptions and prohibit duplicate overview figures.

Preview-only correction; no deployment or Paper edit. Mobile visual review at 390px confirms one main story, no extra overview nodes, transparent header controls, charcoal opening CTA and no horizontal overflow. Physical-device testing remains outside the available desktop checks.


Design-review fixes — 2026-11-04

- Mobile navigation now contains its own scrolling, keeps Close reachable, locks/restores background scroll and inert state, and has a static no-JavaScript navigation fallback.
- Complete chapter frames switch together; paused scroll positions cannot overlay two sets of labels. Enhanced navigation has exactly one selected stage.
- Phone story frames cap at 380px, the existing moving record is larger, and its label identifies Batch 1 learning. Static canonical illustration geometry is unchanged.
- The exact approved introduction comes before the invitation in mobile visual/reading order; desktop composition and neutral opening/header actions remain.
- Verification: typecheck, nine unit tests, static build, full browser suite (68 scenarios, themes, five contact tests, 30 interactions) and full motion suite passed. New design/navigation regressions cover paused boundaries forward/reverse, selection, mobile composition, short portrait/landscape menus, scroll/inert cleanup and no-JS routes.
- Independent code and visual reviews completed. Evidence is saved in this review chat's outputs/implemented directory. Browser results are Chrome emulation; real-device, Safari and screen-reader testing remain unchecked. No deployment.
