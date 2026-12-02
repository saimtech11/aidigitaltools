/**
 * Quality gate: crawls dist/ and fails on SEO / schema / link / asset problems.
 */
import './env.mjs';
import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const dist = path.join(root, 'out');
const SITE_URL = (process.env.SITE_URL || 'https://aidigitaltools.pk').replace(/\/+$/, '');
const SITE_HOST = new URL(SITE_URL).host;

const errors = [];
const warnings = [];
const err = (file, message) => errors.push(`${file}: ${message}`);
const warn = (file, message) => warnings.push(`${file}: ${message}`);

function walk(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'pagefind' || entry.name === '_next') continue;
      // Next emits internal duplicates of the not-found page; 404.html is the real one.
      if (entry.name === '_not-found' || entry.name === '404') continue;
      walk(full, out);
    } else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

const decode = (value) =>
  value
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&mdash;/g, '—')
    .replace(/&ndash;/g, '–')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)));

const strip = (html) => decode(html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());

function urlFor(file) {
  const rel = path.relative(dist, file).split(path.sep).join('/');
  if (rel === 'index.html') return '/';
  if (rel.endsWith('/index.html')) return '/' + rel.slice(0, -'index.html'.length);
  return '/' + rel;
}

const htmlFiles = walk(dist);
const pages = new Map();
const titles = new Map();
const descriptions = new Map();
const inbound = new Map();
const internalLinks = [];

for (const file of htmlFiles) {
  const url = urlFor(file);
  const html = fs.readFileSync(file, 'utf8');
  const item = { file, url, html };

  const title = html.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim();
  if (!title) err(url, 'missing <title>');
  else {
    const titleText = decode(title);
    if (titleText.length > 62) err(url, `title is ${titleText.length} chars (max 62): ${titleText}`);
    if (titles.has(titleText)) err(url, `duplicate title with ${titles.get(titleText)}`);
    else titles.set(titleText, url);
  }

  const desc = html.match(/<meta name="description" content="([^"]*)"/)?.[1];
  if (!desc) err(url, 'missing meta description');
  else {
    const descText = decode(desc);
    if (descText.length > 160) err(url, `meta description is ${descText.length} chars (max 160)`);
    if (descriptions.has(descText)) err(url, `duplicate meta description with ${descriptions.get(descText)}`);
    else descriptions.set(descText, url);
  }

  const robots = html.match(/<meta name="robots" content="([^"]*)"/)?.[1] ?? '';
  const is404 = url === '/404.html';
  if (is404 && !robots.includes('noindex')) err(url, '404 page must be noindex');
  if (!is404 && robots.includes('noindex')) err(url, 'unexpected noindex');

  const canonical = html.match(/<link rel="canonical" href="([^"]*)"/)?.[1];
  if (!is404) {
    if (!canonical) err(url, 'missing canonical');
    else if (!/^https?:\/\//.test(canonical)) err(url, 'canonical is not absolute');
    else if (canonical !== `${SITE_URL}${url}`) err(url, `canonical mismatch: ${canonical}`);
  }

  const h1s = (html.match(/<h1\b/g) || []).length;
  if (h1s !== 1 && !is404) err(url, `expected 1 h1, found ${h1s}`);
  if (is404 && h1s !== 1) err(url, `404 should still have 1 h1, found ${h1s}`);

  const headings = [...html.matchAll(/<h([1-6])\b[^>]*>/g)].map((m) => Number(m[1]));
  let previous = 0;
  for (const level of headings) {
    if (previous && level > previous + 1) {
      err(url, `heading level skipped: h${previous} → h${level}`);
      break;
    }
    previous = level;
  }

  const crumbNav = html.match(/<nav class="crumbs"[\s\S]*?<\/nav>/)?.[0];
  if (url !== '/' && !is404 && !crumbNav) err(url, 'missing visible breadcrumb');

  let graph = [];
  for (const match of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
    try {
      const parsed = JSON.parse(match[1]);
      const nodes = parsed['@graph'] ?? [parsed];
      graph = graph.concat(nodes.filter(Boolean));
      if (!parsed['@context']?.includes('schema.org')) err(url, 'JSON-LD missing schema.org context');
    } catch (e) {
      err(url, `invalid JSON-LD: ${e.message}`);
    }
  }
  if (!graph.length) err(url, 'no JSON-LD');

  const breadcrumb = graph.find((n) => n['@type'] === 'BreadcrumbList');
  if (!is404 && url !== '/') {
    if (!breadcrumb) err(url, 'missing BreadcrumbList JSON-LD');
    else if (crumbNav) {
      const visible = [...crumbNav.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map((m) => strip(m[1]));
      const structured = breadcrumb.itemListElement.map((i) => i.name);
      if (visible.length !== structured.length || visible.some((v, i) => v !== structured[i])) {
        err(url, `breadcrumb mismatch. visible=${JSON.stringify(visible)} jsonld=${JSON.stringify(structured)}`);
      }
      for (const entry of breadcrumb.itemListElement) {
        if (!entry.item?.startsWith(SITE_URL)) err(url, `breadcrumb URL is not absolute: ${entry.item}`);
      }
    }
  }

  const productNode = graph.find((n) => n['@type'] === 'Product');
  const serviceNode = graph.find((n) => n['@type'] === 'Service');
  if (productNode) {
    if (productNode.offers?.priceCurrency !== 'PKR') err(url, 'Product offer is not priced in PKR');
    if (!/^\d+$/.test(String(productNode.offers?.price ?? ''))) err(url, 'Product offer price missing');
    if (!productNode.offers?.priceValidUntil) err(url, 'Product offer missing priceValidUntil');
    if (!productNode.image) err(url, 'Product schema missing image');
    if (productNode.aggregateRating || productNode.review) err(url, 'fake review/rating schema present');
  }
  if (serviceNode && serviceNode.offers?.price) err(url, 'quote-priced Service must not carry a price');

  if (url.startsWith('/how-to-pay/') || html.includes('FAQPage')) {
    const faq = graph.find((n) => n['@type'] === 'FAQPage');
    if (faq && !faq.mainEntity?.length) err(url, 'FAQPage has no questions');
  }

  for (const match of html.matchAll(/<img\b[^>]*>/g)) {
    const tag = match[0];
    if (!/\salt=/.test(tag)) err(url, `img without alt: ${tag.slice(0, 90)}`);
    if (!/\swidth=/.test(tag) || !/\sheight=/.test(tag)) err(url, `img without width/height: ${tag.slice(0, 90)}`);
    const src = tag.match(/\ssrc="([^"]+)"/)?.[1];
    if (src?.startsWith('/') && !src.startsWith('/_next/')) {
      const candidate = path.join(dist, decodeURIComponent(src));
      if (!fs.existsSync(candidate)) err(url, `missing image file ${src}`);
    }
  }

  for (const match of html.matchAll(/<a\b[^>]*href="([^"]*)"[^>]*>/g)) {
    let href = decode(match[1]);
    if (!href || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('#')) continue;
    if (href.startsWith('http')) {
      try {
        const parsed = new URL(href);
        if (parsed.host !== SITE_HOST) continue;
        href = parsed.pathname + parsed.search;
      } catch {
        continue;
      }
    }
    if (!href.startsWith('/')) continue;
    const [pathPart] = href.split(/[?#]/);
    if (pathPart.startsWith('/pagefind/') || pathPart.startsWith('/_next/')) continue;
    internalLinks.push({ from: url, to: pathPart });
    let target = path.join(dist, decodeURIComponent(pathPart));
    if (pathPart.endsWith('/')) target = path.join(target, 'index.html');
    else if (!path.extname(pathPart)) target = path.join(target, 'index.html');
    if (!fs.existsSync(target)) err(url, `broken internal link ${pathPart}`);
    const normalized = pathPart.endsWith('/') ? pathPart : pathPart + (path.extname(pathPart) ? '' : '/');
    inbound.set(normalized, (inbound.get(normalized) ?? 0) + 1);
  }

  for (const placeholder of ['[BRAND_NAME]', '[DOMAIN]', '[LAST_UPDATED]', '[PRICE_VALID_UNTIL]', 'TODO', 'lorem ipsum']) {
    if (html.includes(placeholder)) err(url, `placeholder text found: ${placeholder}`);
  }

  pages.set(url, item);
}

// Orphans: every page must be linked from another page.
for (const url of pages.keys()) {
  if (url === '/' || url === '/404.html') continue;
  if (!inbound.get(url)) err(url, 'orphan page (no inbound links)');
}

// Sitemaps
const sitemapFiles = ['sitemap-products.xml', 'sitemap-hubs.xml', 'sitemap-categories.xml', 'sitemap-pages.xml'];
const sitemapUrls = new Set();
for (const name of sitemapFiles) {
  const file = path.join(dist, name);
  if (!fs.existsSync(file)) {
    err(name, 'missing sitemap file');
    continue;
  }
  const xml = fs.readFileSync(file, 'utf8');
  for (const match of xml.matchAll(/<loc>([^<]+)<\/loc>/g)) sitemapUrls.add(match[1]);
  if (!xml.includes('<urlset')) err(name, 'not a valid urlset');
}
const indexFile = path.join(dist, 'sitemap-index.xml');
if (!fs.existsSync(indexFile)) err('sitemap-index.xml', 'missing sitemap index');
else {
  const indexXml = fs.readFileSync(indexFile, 'utf8');
  for (const name of sitemapFiles) if (!indexXml.includes(`/${name}`)) err('sitemap-index.xml', `does not list ${name}`);
}

for (const url of pages.keys()) {
  if (url === '/404.html') continue;
  if (!sitemapUrls.has(SITE_URL + url)) err(url, 'page missing from sitemap');
}
for (const loc of sitemapUrls) {
  if (!loc.startsWith(SITE_URL)) {
    err('sitemap', `non-absolute URL ${loc}`);
    continue;
  }
  const url = loc.slice(SITE_URL.length);
  if (!pages.has(url)) err('sitemap', `URL does not exist in out: ${loc}`);
}

if (!fs.existsSync(path.join(dist, 'robots.txt'))) err('robots.txt', 'missing');
else {
  const robots = fs.readFileSync(path.join(dist, 'robots.txt'), 'utf8');
  if (!robots.includes('Sitemap:')) err('robots.txt', 'missing Sitemap line');
  for (const bot of ['GPTBot', 'PerplexityBot', 'ClaudeBot', 'Google-Extended']) {
    if (!robots.includes(bot)) warn('robots.txt', `no explicit rule for ${bot}`);
  }
}

for (const name of ['llms.txt', 'llms-full.txt', '_headers', '_redirects']) {
  if (!fs.existsSync(path.join(dist, name))) err(name, 'missing build artefact');
}

const waPages = [...pages.values()].filter((p) => p.html.includes('wa.me/923043140460'));
if (waPages.length < pages.size) warn('site', `${pages.size - waPages.length} pages have no WhatsApp link`);

console.log(`Audited ${pages.size} HTML pages.`);
console.log(`Errors: ${errors.length} · Warnings: ${warnings.length}`);
for (const message of errors.slice(0, 50)) console.log('  ERR  ' + message);
if (errors.length > 50) console.log(`  … ${errors.length - 50} more errors`);
for (const message of warnings.slice(0, 15)) console.log('  WARN ' + message);

if (errors.length) process.exit(1);
