/**
 * Post-build: split sitemaps, Cloudflare headers/redirects, IndexNow key.
 */
import './env.mjs';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const dist = path.join(root, 'out');
const SITE_URL = (process.env.SITE_URL || 'https://aidigitaltools.pk').replace(/\/+$/, '');
const today = new Date().toISOString().slice(0, 10);

const products = fs
  .readdirSync(path.join(root, 'data/products'))
  .filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(fs.readFileSync(path.join(root, 'data/products', f), 'utf8')));

const hubs = new Map();
for (const p of products) {
  const prev = hubs.get(p.hub_slug);
  if (!prev) hubs.set(p.hub_slug, { slug: p.hub_slug, last: p.last_updated, category: p.category });
  else if (p.last_updated > prev.last) prev.last = p.last_updated;
}

const categories = new Map();
for (const p of products) {
  const prev = categories.get(p.category);
  if (!prev) categories.set(p.category, { slug: p.category, last: p.last_updated });
  else if (p.last_updated > prev.last) prev.last = p.last_updated;
}

const escapeXml = (value) =>
  value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function urlset(entries) {
  const body = entries
    .map(
      (entry) =>
        `  <url>\n    <loc>${escapeXml(SITE_URL + entry.loc)}</loc>\n    <lastmod>${entry.lastmod}</lastmod>\n  </url>`,
    )
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`;
}

const productEntries = products.map((p) => ({ loc: `/${p.hub_slug}/${p.slug}/`, lastmod: p.last_updated }));
const hubEntries = [...hubs.values()].map((h) => ({ loc: `/${h.slug}/`, lastmod: h.last }));
const categoryEntries = [...categories.values()].map((c) => ({ loc: `/category/${c.slug}/`, lastmod: c.last }));
const pageEntries = [
  { loc: '/', lastmod: today },
  { loc: '/price-list/', lastmod: today },
  { loc: '/compare/', lastmod: today },
  { loc: '/blog/', lastmod: today },
  { loc: '/tools/', lastmod: today },
  { loc: '/how-to-pay/', lastmod: today },
  { loc: '/warranty-policy/', lastmod: today },
  { loc: '/faq/', lastmod: today },
  { loc: '/about/', lastmod: today },
  { loc: '/contact/', lastmod: today },
  { loc: '/privacy-policy/', lastmod: today },
  { loc: '/terms/', lastmod: today },
];

const sets = [
  ['sitemap-products.xml', productEntries],
  ['sitemap-hubs.xml', hubEntries],
  ['sitemap-categories.xml', categoryEntries],
  ['sitemap-pages.xml', pageEntries],
];

for (const [name, entries] of sets) {
  fs.writeFileSync(path.join(dist, name), urlset(entries));
}

const index = `<?xml version="1.0" encoding="UTF-8"?>\n<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sets
  .map(([name]) => `  <sitemap>\n    <loc>${SITE_URL}/${name}</loc>\n    <lastmod>${today}</lastmod>\n  </sitemap>`)
  .join('\n')}\n</sitemapindex>\n`;
fs.writeFileSync(path.join(dist, 'sitemap-index.xml'), index);

// Cloudflare Pages headers
const headers = `/*
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
  Permissions-Policy: geolocation=(), microphone=(), camera=()
  Content-Security-Policy: default-src 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://www.googletagmanager.com https://www.clarity.ms; style-src 'self' 'unsafe-inline'; img-src 'self' data: https:; font-src 'self'; connect-src 'self' https://www.google-analytics.com https://region1.google-analytics.com https://*.clarity.ms; worker-src 'self' blob:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'
  Cache-Control: public, max-age=0, must-revalidate

/_next/static/*
  Cache-Control: public, max-age=31536000, immutable

/images/*
  Cache-Control: public, max-age=31536000, immutable

/og/*
  Cache-Control: public, max-age=31536000, immutable

/fonts/*
  Cache-Control: public, max-age=31536000, immutable

/robots.txt
  Content-Type: text/plain; charset=utf-8

/llms.txt
  Content-Type: text/plain; charset=utf-8

/llms-full.txt
  Content-Type: text/plain; charset=utf-8

/*.txt
  Content-Type: text/plain; charset=utf-8

/*.xml
  Content-Type: application/xml; charset=utf-8
`;
fs.writeFileSync(path.join(dist, '_headers'), headers);

// Cloudflare Pages only accepts relative source paths in _redirects, so the
// www -> apex redirect cannot live here. Configure it with a Cloudflare
// Redirect Rule on the zone (Pages handles http -> https automatically).
fs.writeFileSync(
  path.join(dist, '_redirects'),
  '# www -> apex redirect is configured in Cloudflare Redirect Rules.\n',
);

// IndexNow key file
const key = process.env.INDEXNOW_KEY || 'a7f3c9e1b64d4f8a9c2d5e7b1f0a3c68';
fs.writeFileSync(path.join(root, 'public', `${key}.txt`), key);
fs.writeFileSync(path.join(dist, `${key}.txt`), key);

console.log(`Sitemaps: ${productEntries.length} products, ${hubEntries.length} hubs, ${categoryEntries.length} categories, ${pageEntries.length} pages.`);
