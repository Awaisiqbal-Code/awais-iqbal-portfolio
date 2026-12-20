// Pre-renders every route to static HTML so content, titles and descriptions exist without JavaScript.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const root = path.resolve('dist');
const client = path.join(root, 'client');
const SITE_URL = (process.env.SITE_URL || '').replace(/\/$/, '');
const INDEXABLE = process.env.INDEXABLE === '1';
const { render, metaFor, ALL_PATHS } = await import(pathToFileURL(path.join(root, 'server', 'entry-server.js')).href);
let template = fs.readFileSync(path.join(client, 'index.html'), 'utf8');
// preload the display face so the headline (the LCP element) paints in its final font
const fontFile = fs.readdirSync(path.join(client, 'assets')).find((f) => /playfair-display-latin-600-normal.*\.woff2$/.test(f));
if (fontFile) template = template.replace('<!--head-->', `<link rel="preload" href="/assets/${fontFile}" as="font" type="font/woff2" crossorigin />\n    <!--head-->`);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');

function page(url, status = 200) {
  const m = metaFor(url);
  const title = m.title.includes('Awais Iqbal') ? m.title : `${m.title} · Awais Iqbal`;
  const canonical = SITE_URL ? `<link rel="canonical" href="${SITE_URL}${url === '/' ? '/' : url}" />` : '';
  const robots = INDEXABLE && status === 200 ? '' : '<meta name="robots" content="noindex" />';
  const ld = url === '/' ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Person', name: 'Awais Iqbal', jobTitle: 'AI & Generative AI Developer', address: { '@type': 'PostalAddress', addressLocality: 'Lahore', addressCountry: 'PK' }, sameAs: ['https://github.com/awaisiqbal-dev', 'https://www.linkedin.com/in/awais-iqbal-8529023b0'] })}</script>` : '';
  const head = `<title>${esc(title)}</title>
    <meta name="description" content="${esc(m.description)}" />
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(m.description)}" />
    <meta property="og:type" content="website" />
    ${SITE_URL ? `<meta property="og:image" content="${SITE_URL}/og.png" />` : ''}
    <meta name="twitter:card" content="summary_large_image" />
    ${canonical}${robots}${ld}`;
  const html = template
    .replace(/<!--head-->[\s\S]*<!--\/head-->/, head)
    .replace('<!--app-->', render(url));
  return html;
}

let n = 0;
for (const url of ALL_PATHS) {
  const out = url === '/' ? path.join(client, 'index.html') : path.join(client, url, 'index.html');
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, page(url));
  n++;
}
fs.writeFileSync(path.join(client, '404.html'), page('/404-not-found', 404));
if (SITE_URL) {
  fs.writeFileSync(path.join(client, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${ALL_PATHS.map((u) => `  <url><loc>${SITE_URL}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
}
fs.writeFileSync(path.join(client, 'robots.txt'), INDEXABLE ? `User-agent: *\nAllow: /\n${SITE_URL ? `Sitemap: ${SITE_URL}/sitemap.xml\n` : ''}` : 'User-agent: *\nDisallow: /\n');
console.log(`prerendered ${n} routes + 404 (indexable: ${INDEXABLE})`);
