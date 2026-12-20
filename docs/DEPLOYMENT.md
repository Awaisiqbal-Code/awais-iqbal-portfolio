# Deployment
## Vercel (recommended, new project — do not reuse the existing portfolio project)
1. Push this folder to a **new** repo/branch.
2. New Vercel project → framework "Other"; `vercel.json` sets build `npm run build`, output `dist/client`, clean URLs and security headers (CSP, HSTS, nosniff, referrer, permissions).
3. Preview: leave `INDEXABLE` unset → every page `noindex`, robots disallow.
4. Production (only after owner approval of the domain): set `SITE_URL` and `INDEXABLE=1`, add `public/og.png` (1200×630).
Any static host works: serve `dist/client`, map unknown paths to `404.html`.

## Enabling a real AI assistant (not implemented)
Needs a server route (e.g. Vercel function `api/ask`) that: retrieves with `src/lib/search.ts`, sends only retrieved snippets + question to the provider with a key from server env, enforces length/rate limits, returns answer + source IDs, retains nothing. Until that is built and tested the UI must keep saying that answers come from the case files with no AI model.
