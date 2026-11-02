# EU-first page and native themes — implementation record

Approved specification: the user's proposed plan in this chat, accepted on 2 November 2026.
Base: 8f58eb8. Work in the clean, dedicated codex/website-preview checkout, separate from the research repository.

## Work
1. Add the EU-first public page and shared copy, navigation, theme provider and accessible System/Light/Dark selector.
2. Tokenise fixed colours, preserve orange/dark surfaces, remove the Progress note, strengthen the canonical SVG.
3. Sync approved Paper headers and illustrations; add EU-first desktop/mobile and dark Approach desktop/mobile boards.
4. Verify responsive accessibility and theme behaviour; one independent final review; publish through the existing Keychain-backed script and check live files.

## Decisions and constraints
- Preserve the homepage introduction, research confidentiality, static export and contact preview behaviour.
- next-themes 0.4.6; default System; storage key evadapt-theme; header menu breakpoint 900px.
- New route /eu-first/ explains European preference and the long-term sovereignty mission. No EU-only stack or validated industrial capability claim.
- Pre-flight: colour tokens are shared by themes, new page and Paper. Fixed dark/orange surfaces must not inherit an inverted foreground/background pair.
- Existing clean dedicated feature checkout is used in place; the deployed workflow and user Terminal commands already point here. No main/shared research branch is touched.

## Execution ledger
- Baseline: clean tree; 5 contact and 9 deployment tests pass.
- Theme behaviour test was RED against the old build (missing data-theme), then GREEN after the provider/header implementation.
- Website: EU-first copy is 312 words; header/footer/home mission links added. Shared semantic colours preserve fixed orange and dark sections. Progress note removed; illustration primary strokes 1.9, mesh 1.0 at 80% opacity.
- Checks: production build/typecheck, 14 existing tests, 68 responsive browser scenarios and theme behaviour pass. Additional pre-hydration/no-JavaScript checks are included in final verification.
- Paper: approved headers/footers updated, Progress note removed, six SVG instances strengthened, four new artboards created. EU-first desktop/mobile and dark Approach desktop/mobile reviewed; dark link rules corrected for contrast.
- Paper review complete: all affected desktop/mobile compositions checked; no clipping. EU-first text matches shared JSON on both new boards. Dark reference link borders and shared-state header widths corrected. Working indicators released.
- Independent final review: no Critical, Important or Minor findings. Additional checks at 901/920/950/1000/1100px, full mobile focus traversal, blocked-JavaScript stored overrides and unchanged SVG geometry all passed. Hosting/Paper checks remain the lead's responsibility; Safari/Firefox and a screen reader were not separately exercised.
- Geometry verification: all 129 SVG elements preserve geometry; white traces unchanged. Homepage introduction is identical. Internal provenance is absent from the static export.
- Deployment complete: npm run deploy reran typecheck, all 14 tests and the production build, then uploaded 60 changed files. All 87 public export files match live HTTPS bytes.
- Live checks passed: System/Light/Dark behaviour in an isolated browser without extensions, persistence, operating-system changes, unavailable storage, pre-hydration colour and no-JavaScript fallback. Independent HTTP-to-HTTPS and custom-404 checks passed.
- Chrome UI verification: Progress note is absent; EU-first page and native selector are visible. Dark desktop and Light mobile screenshots saved. Selector restored to System and temporary viewport override reset. Live EU-first tab left open.
- Paper: https://app.paper.design/file/01M6EC4F8241WVNF212ZCEBFQG/p-2-0 — four new artboards (EU-first desktop/mobile; Approach dark desktop/mobile), shared states and approved existing headers/footers/illustrations updated.
