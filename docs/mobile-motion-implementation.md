# Mobile-first motion implementation

Owner-approved direction: GSAP ScrollTrigger and selected React Bits components; preview only.

On this page, the bioreactor's fault-response-learning sequence becomes a persistent illustrated chapter. Preserve editorial typography, orange, homepage copy and canonical geometry. Replace brief mobile entrances with scroll-linked changes that reverse with scrolling. Use a bounded sticky scene with readable captions, native scrolling, stage links, and a static fallback for reduced motion, short screens and unavailable JavaScript.

Implementation plan (writing-plans skill):
1. Add a browser regression proving that the scene stays visible and changes while a phone scrolls. The old build must fail.
2. Install GSAP/@gsap/react; vendor React Bits AnimatedContent with source revision/license. Patch only visible server markup and runtime reduced-motion handling. Use this for the homepage's supporting sections; remove the replaced observer/CSS effects.
3. Replace StoryMotion's camera calculations and timed sequences with a GSAP timeline. BioreactorStory/CSS supply aligned chapter frames and a responsive sticky stage. Keep Approach/static markup and original SVG geometry.
4. Verify forward/reverse scrubbing, stage navigation/history/focus, runtime preferences, resize, light/dark, no JS and readable short screens. Run typecheck, unit suite, build and existing browser suites. Inspect screenshots at phone/tablet/desktop sizes and record limitations.

Alternative considered: Motion useScroll can implement the story, but GSAP coordinates the chapter timeline and the selected upstream component with one engine. Rive would require recreating the asset. Lenis adds scrolling behaviour without solving the story and is omitted.

Scope: package files, StoryMotion, BioreactorStory, story CSS, AnimatedContent, homepage markup/styles, replaced HomeMotion, guidance, focused browser tests. No public copy changes, Paper changes, hosting changes or deployment.

Implementation complete. The initial phone regression failed against the old preview because the continuous illustration was hidden. It is now incorporated into tests/motion.mjs alongside actual scroll advance/hold/reverse, chapter-boundary continuity, geometry parity, caption fit, fragments/history/focus, responsive resize, runtime reduced-motion cleanup and no-JS checks. See docs/homepage-motion-preview.md for the review ledger and source provenance.


Follow-up: the owner approved all five additional motion recommendations. V5 adds shared SplitText heading reveals, an expanding reactor entrance, DrawSVG response traces and a MotionPath experience marker, a React Bits-derived menu stagger, and stronger progress/closing/footer reveals. The existing GSAP packages cover the implementation. No Flip, Rive, Lenis, additional animation engine or paid tooling was necessary. Tests and the visual-review record are in homepage-motion-preview.md.

V6 completes page-specific groups and documents them in Paper. Home and desktop Approach gain overview bookends. Below 901px Approach deliberately uses an unpinned scroll-drawn walkthrough: its longer explanatory text otherwise shrank the drawing too much. All controls use the shared orange, icons are SVG rather than emoji-capable glyphs, and typography uses shared semantic sizes. See homepage-motion-preview.md for verification and physical-device limitations.
