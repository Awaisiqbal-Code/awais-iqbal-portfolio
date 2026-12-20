# Awais Iqbal — Proof of Work (v2.0, Living Systems Atlas)

A new, isolated portfolio site. It does **not** touch the existing site (awais-portfolio-gold.vercel.app), its repo or any project repo.

## Run
```bash
npm ci
npm run dev            # local dev server
npm test               # 21 unit tests: Match Maker, chat audit, portfolio search
npm run build          # typecheck → client build → SSR build → prerender 18 routes + 404 into dist/client
npm run build:preview  # hash-routed single-page build for sandboxed previews (dist/preview)
```
Node 20+ (built with Node 22). Deploy `dist/client` (see docs/DEPLOYMENT.md).

## What's inside
| Path | What |
|---|---|
| `src/content/` | Typed source of truth: projects, profile, evidence register (every number lives once in `evidence.ts`), atlas layers |
| `src/components/atlas/` | Procedural Three.js atlas (`scene.ts`, lazy-loaded) + accessible HTML labels, controls and SVG fallback |
| `src/content/pitches.json`, `src/components/pitch/` | One high-level pitch per case file (problem → idea → how it works → why it's different → proof → close), rendered as a keyboard/swipe slide deck at `/work/:slug/pitch`, indexed at `/pitches`. Same content as the presentation decks, minus internal placeholder slides |
| `src/lib/matchmaker.ts`, `fixtures.ts` | Pure Match Maker logic + synthetic catalogue + 6 stored scenarios |
| `src/lib/chataudit.ts` | CSR response-pair / reply-state / CGPA-tier rules |
| `src/lib/search.ts` | BM25 portfolio search used by /ask (labelled "AI service not configured") |
| `scripts/prerender.mjs` | Static HTML per route, titles, descriptions, JSON-LD, robots, sitemap |
| `docs/` | Architecture, tokens, evidence register, demo spec, deployment, QA report |

## Content rules
Facts come only from inspected public repos, the CV in the owner's portfolio repo and the owner's overview. Anything not independently checkable is labelled *Owner-reported*. Screenshots are the Processing Portal repo's own demo-data screenshots. Edit content in `src/content/` only.

## Ownership
Code written for Awais Iqbal; all project facts and screenshots belong to their owners. Fonts: Playfair Display, Inter (SIL OFL), JetBrains Mono (OFL) via @fontsource. Three.js (MIT). Icons are hand-drawn inline SVG.
