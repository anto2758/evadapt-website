# Preview completion implementation plan

Goal: finish the approved page motion, restore overview bookends, consolidate typography and make every button use illustration orange with near-black text and no emoji.

Architecture: reuse PageMotion, StoryMotion and the installed GSAP plugins. Mark coordinated page groups in server markup; animate their children with scoped timelines. Reuse the reactor controller on Approach with its existing copy and fragment IDs. Add opening/closing overview figures outside the bounded sticky stage. Native navigation, reduced motion, no-JS, contact behaviour and static export remain intact.

Scope: shared palette/type styles; decorative SVG Arrow; page markup; PageMotion/StoryMotion/BioreactorStory; meaningful browser regressions; Paper motion reference board and button samples. Preserve unrelated edits, canonical illustration, introduction, verified status copy and confidentiality. No deployment or fresh research claims.

- [x] Add browser regressions for orange controls/no emoji, page-specific movement, overview order, native transitions and reduced motion; demonstrate failure on v5.
- [x] Unify button tokens across themes; separate current-phase panel tokens; replace arrow glyphs with SVG; consolidate text sizes into semantic roles.
- [x] Animate Approach with existing story, add overview bookends, and coordinate Research, Progress journal, EU commitments, founder/invitations and update-detail sections.
- [x] Run typecheck, unit tests, static build, browser suites and scroll checks. Review phone/tablet/desktop screenshots in both themes.
- [x] Document final states and timing in the existing Paper design file, review screenshots and release edit indicators.

Choice: keep GSAP/native CSS rather than add another engine. Overview figures outside the sticky stage retain the already-tested chapter timings and avoid a longer scroll trap. Ordinary text remains full contrast. Physical iPhone testing cannot be performed with the available desktop environment; report that limit.

Implementation adjustment after measurement: the 320×667 Approach pin left only 92px for the drawing. Approach now uses full-size, unpinned animated scenes below 901px, preserving all copy; Home retains the shorter pinned narrative. Tests assert phone drawing height above 220px and visible trace progression.
