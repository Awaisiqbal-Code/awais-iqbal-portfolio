# Architecture
Vite + React 19 + TypeScript (same toolchain family as the owner's current portfolio repo), React Router 7.
- **Rendering**: `entry-server.tsx` + `scripts/prerender.mjs` write real HTML for all 18 routes (SEO, no-JS reading); the client hydrates. Preview build uses HashRouter for sandboxed hosts.
- **3D**: `components/atlas/scene.ts` is a separate lazy chunk (~143 KB gz) loaded on idle after text paints; desktop only by default, phones/low-power start with an SVG drawing and a "View in 3D" button. Render-on-demand (no continuous loop), DPR cap 1.75, pauses offscreen/hidden tab, falls back on context loss or missing WebGL. Labels are HTML buttons projected from 3D coordinates.
- **Initial JS** ~117 KB gzip (budget 200 KB).
- **Data**: typed content in `src/content`, one metrics registry. Search corpus generated from that content at runtime (versioned `CORPUS_VERSION`).
- **No backend**: no forms, no analytics, no cookies, no storage. Contact = mailto + copy.
