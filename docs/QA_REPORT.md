# QA report — 19 Dec 2026 (measured, local production build)

## Automated
- `npm test`: **21/21 pass** (Match Maker 11, chat audit 5, search 5).
- `tsc --noEmit`: clean. Production build + prerender: 18 routes + 404.
- Playwright E2E (Chrome): **30/30 pass** — 3D loads; layer select/Esc/aria-pressed; rotate/zoom/reset; layer → case route; direct load of 6 routes incl. 404; Match Maker recalculation + validation; Ask cites sources + refuses restricted; query-param filters; CV served; mobile menu open/Esc; **no horizontal overflow at 360, 390, 430, 768, 1024, 1280, 1920** on 9 pages; prerendered content without JS; no-WebGL + reduced-motion fallback with working layer buttons.

## Lighthouse 12 (lab, headless Chrome with software WebGL — no GPU)
| Page | Mobile perf / a11y / BP | Desktop perf / a11y / BP |
|---|---|---|
| / | 82 / 95→fixed* / 100 | 67 / 95→fixed* / 100 |
| /work/processing-portal-match-maker | 74 / 100 / 100 | 99 / 100 / 100 |
| /lab/match-maker | 77 / 100 / 100 | 99 / 100 / 100 |
SEO scores 63–66 only because the preview is deliberately `noindex`; set `INDEXABLE=1` on the approved domain.
*The one a11y failure (aria-controls pointing at a not-yet-rendered panel) was fixed after measurement; not re-measured.
Desktop home TBT ≈ 0.9 s is the 3D scene built on a CPU software renderer; expect much less on real GPUs — **re-measure on real hardware**. Mobile LCP 3.7–4.6 s under Lighthouse's simulated slow 4G; field data not available. Targets (perf ≥85 mobile) are **not yet met** on mobile.
Bundle: initial JS 117 KB gzip (target ≤200), 3D chunk 143 KB gzip, lazy.

## Not done / limitations
- Safari/Firefox not tested (Chromium only). Screen-reader check was structural (roles, names, live regions), not a manual NVDA/VoiceOver run. 200% zoom not separately tested.
- Real LLM assistant not built: /ask is presented as instant answers from the case files, stating that no AI model is used.
- No contact form (mailto + copy, by design). No OG image yet.
- Not deployed to Vercel (no access). Preview is a hash-routed build in a private Claude artifact.


## Pitches update (Dec 2026)
- New routes: `/pitches` and `/work/:slug/pitch` for all 8 case files (27 prerendered routes + 404).
- Entry points: header nav, home "Pitches" section, a "Why it's different" comparison on every case file, the project list tag and the recruiter table.
- Deck viewer: arrow keys / PageUp / PageDown / swipe, clickable progress rail, `?s=` deep links, talk track (speaker notes), "All slides" reading mode, full-screen present. Without JavaScript every slide renders as a stacked page.
- Slides reflow under 760 px container width (comparison tables become labelled rows) instead of shrinking text.
- Checked: every slide of every pitch at 1440, 1024 and 390 px has no clipped content; no horizontal page overflow; unit tests 25/25; browser checks 40/40 (incl. pitch navigation, deep link, no-JS reading).
- Fixed along the way: hydration mismatch on `/work?…` when filters came from the URL (filters now apply after hydration).
