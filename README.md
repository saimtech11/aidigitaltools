# AI Digital Tools — aidigitaltools.pk

Static, SEO/AEO/GEO-focused catalogue for **AI Digital Tools**, an independent reseller of AI tools and digital subscriptions in Pakistan. Orders happen on WhatsApp (`+92 304 3140460`); there is no cart, checkout, login or payment gateway on the site.

- **266 product pages**, **94 brand hubs**, **13 categories**, plus A–Z tools, policy pages and 404 — 386 pages in total.
- **Next.js 16 App Router**, React 19, `output: 'export'`, TypeScript strict, hand-written CSS with golden-ratio tokens.
- **Pagefind** search (loaded only when the search dialog opens), **satori + resvg + sharp** for product tiles and OG images.
- Split sitemaps, `llms.txt` / `llms-full.txt`, IndexNow, Cloudflare `_headers`.
- `npm run build` ends with `npm run audit` and fails on any SEO/schema/link regression.

---

## Quick start

```bash
# Node 22.12+ required (Wrangler 4.170+)
npm install

# copy env and adjust
cp .env.example .env

# dev server on http://localhost:4321 (rebuilds product JSON first)
npm run dev

# production export + search index + sitemaps + audit
npm run build

# preview the exported site through the Cloudflare Pages runtime
npm run preview
```

The static export is written to `out/`.

On Windows, `start-local.bat` runs the same checks, prepares the data and starts the dev server on port 4321. Pass `--no-open` to skip opening the browser.

---

## Environment variables

Set these in `.env`. Next.js loads them for the app, and the Node scripts load them through `scripts/env.mjs`.

| Variable | Purpose | Default |
|---|---|---|
| `SITE_URL` | Absolute site URL, no trailing slash. Drives canonical URLs, sitemaps, robots, JSON-LD. | `https://aidigitaltools.pk` |
| `USD_PKR_RATE` | Approximate PKR→USD rate for the secondary price label. Schema is always PKR. | `280` |
| `GA4_ID` | Optional GA4 measurement ID. Analytics loads after first interaction or 3s idle. | empty |
| `CLARITY_ID` | Optional Microsoft Clarity project ID. | empty |
| `SOCIAL_URLS` | Comma-separated profile URLs for `Organization.sameAs`. Omit to leave it out. | empty |
| `INDEXNOW_KEY` | Key used by `npm run indexnow`; a `{key}.txt` file is published at the site root. | built-in default |

`SITE_URL` must be set correctly **before** the build; changing it afterwards invalidates canonicals and sitemap URLs.

---

## Scripts

| Command | What it does |
|---|---|
| `npm run data` | Parses `data_raw/AI_Digital_Tools_Catalogue.txt` + `.csv` into `data/products/NNN.json`. |
| `npm run media` | Generates product tiles (`public/images/*.webp|avif`), OG images (`public/og/*.png`), logo, icons, favicon, manifest. Existing files are skipped; use `node scripts/media.mjs --force` to rebuild all. |
| `npm run logos` | Slices `reference/logo-sheet.png` into `public/logos/` tiles and rewrites `src/data/logos.json`. Hubs without a supplied tile fall back to a monogram. |
| `npm run build` | data → media → `next build` → Pagefind → sitemaps/headers → SEO audit. |
| `npm run build:site` | `next build` → Pagefind → sitemaps (skips data/media regeneration). |
| `npm run preview` | Serves `out/` through `wrangler dev` on port 4321. |
| `npm run deploy` | Builds, audits, then deploys `out/` with `wrangler deploy`. |
| `npm run deploy:site` | Deploys the existing `out/` without rebuilding. |
| `npm run cf:dev` | Serves `out/` through the local Workers runtime on port 4321. |
| `npm run check` | `next typegen` + `tsc --noEmit`. |
| `npm run lint` | ESLint over scripts, `src/**/*.{ts,tsx}` and `app/**/*.{ts,tsx}`. |
| `npm run format` | Prettier write. |
| `npm run audit` | Crawls `out/` and fails on SEO, schema, link, asset and orphan-page problems. |
| `npm run indexnow` | Submits every sitemap URL to IndexNow (Bing/Yandex/etc.). Add `-- --changed` to submit only URLs with today's lastmod. |

---

## Adding or editing a product

The source of truth is the catalogue export in `data_raw/`:

- `AI_Digital_Tools_Catalogue.txt` — full product copy (markdown-style blocks).
- `AI_Digital_Tools_Catalogue.csv` — id, name, brand, category, price, URL.

1. Edit the catalogue text/CSV.
2. Run `npm run data` to regenerate `data/products/*.json`.
3. Run `npm run media` to add any new tile/OG images.
4. Run `npm run build` and fix anything the audit reports.

Each JSON record is validated by Zod in `src/lib/content.ts`. A malformed record fails the build with a readable error instead of rendering broken pages.

Plans that are not in the catalogue export yet live in `data/extra/`. `npm run data` merges them after parsing `data_raw/`, so they survive regeneration. Add the file there, not directly in `data/products/`.

### Product data rules

- Never rewrite product copy, prices, warranty or plan type. The templates render the supplied copy verbatim.
- `price_pkr: null` means **quote-priced**: the UI shows “Live PKR quote on WhatsApp” and schema uses `Service` (never an `Offer` with a price).
- `seo_title` must stay ≤ 62 characters (decoded), `meta_description` ≤ 160.
- Product URLs are `/{hub_slug}/{slug}/`; hub URLs are `/{hub_slug}/`.
- `availability` is one of `InStock`, `MadeToOrder`, `PreOrder`, `OutOfStock`, `SoldOut`.

### Changing the USD rate

Edit `USD_PKR_RATE` in `.env` and rebuild. USD values are display-only; all schema, canonical pricing and WhatsApp messages use PKR.

### Brand logos

`reference/logo-sheet.png` is the source for the brand tiles. `npm run logos` crops each tile, composites it on a clean white square and writes 128px WebP/PNG plus a 96px WebP to `public/logos/`. It also rewrites `src/data/logos.json`, which maps every hub slug to its files. `src/lib/logos.ts` supplies monograms for hubs that have no tile, and the four PakAITools-branded tiles in the sheet are intentionally skipped. Brand marks that are not on the sheet (TikTok, WhatsApp, Bigo Live, the travel-SIM tile and the shared Claude mark) are downloaded into `reference/brand-logos/` and listed in the `MANUAL` map inside `scripts/slice-logos.mjs`. Re-run the script only when the sheet or those sources change; the normal build uses the committed files.

---

## Architecture

```
data_raw/                 source catalogue (TXT + CSV)
data/products/            generated per-product JSON (read by the Zod loader)
app/                      Next.js App Router
  layout.tsx              root shell: metadata, theme/analytics scripts, header/footer
  page.tsx                home
  [hub]/page.tsx          hub template (“{brand} Price in Pakistan”)
  [hub]/[slug]/page.tsx   product template
  category/[category]/    category template
  tools/page.tsx          A–Z catalogue
  *.tsx                   FAQ, payment, warranty, about, contact, privacy, terms, 404
  robots.txt/route.ts     robots.txt
  llms.txt/route.ts       llms.txt
  llms-full.txt/route.ts  llms-full.txt
src/
  components/             header, footer, buy box, price table, sections, search, sticky bar
  config/site.ts          brand, phone, payments, USD rate, env-driven values
  config/categories.ts    the 13 category definitions
  lib/content.ts          Zod schema + JSON loader
  lib/catalog.ts          product/hub helpers, URL builders, duration parsing
  lib/schema.ts           JSON-LD graph builders
  lib/metadata.ts         Next Metadata helpers (canonical, OG, robots)
  lib/format.ts           PKR/USD formatting, title/description fitting
  lib/wa.ts               WhatsApp deep links with prefilled order text
  styles/                 tokens, global layout and ported component styles
scripts/
  build-data.mjs          catalogue parser → JSON
  media.mjs               tiles, OG images, logo/icons/favicon/manifest
  sitemaps.mjs            split sitemaps, _headers, _redirects, IndexNow key
  seo-audit.mjs           quality gate over out/
  indexnow.mjs            post-deploy URL submission
  fonts.mjs               downloads satori fonts into assets/fonts
public/                   fonts, generated images, OG images, icons, manifest, IndexNow key
```

---

## SEO / AEO / GEO behaviour

- Every page is pre-rendered HTML with one `<h1>`, visible breadcrumbs above the H1, canonical, OG/Twitter tags.
- Product pages emit a single JSON-LD `@graph`: `Organization`, `WebSite`, `WebPage` (with `speakable`), `Product` or `Service`, `BreadcrumbList`, `FAQPage`, and `HowTo` when a timeline exists.
- Hub and category pages emit `CollectionPage` + `ItemList` + `BreadcrumbList` + `FAQPage`.
- Prices are in real `<table>`/`<dl>` elements; “Last updated” is visible and matches `dateModified`.
- `robots.txt` welcomes AI crawlers (`GPTBot`, `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, `ClaudeBot`, `Google-Extended`, `Applebot-Extended`, `Bingbot`).
- `/llms.txt` lists categories, brands and key pages; `/llms-full.txt` includes every product’s answer, spec and URL.
- No fake reviews, ratings, counters, countdowns or city doorway pages. No `AggregateRating` / `Review` schema.

### Quality gate

`npm run audit` checks the built `out/` for:

- missing/duplicate titles, titles > 62 chars (decoded), missing/duplicate/oversized descriptions;
- exactly one `<h1>`, no skipped heading levels;
- missing/relative/non-self canonicals;
- missing visible breadcrumbs or visible-vs-JSON-LD breadcrumb mismatches;
- invalid JSON-LD, Product offers not in PKR, quote products carrying a price;
- images without `alt`/`width`/`height`, or missing image files;
- broken internal links and orphan pages;
- pages missing from sitemaps and sitemap URLs that do not exist;
- leftover `[BRAND_NAME]`, `[DOMAIN]`, `TODO`, `lorem` placeholders.

Latest verification (Lighthouse against the local Next.js export): **100 Performance, 100 Accessibility, 100 Best Practices, 100 SEO** on the home page, a category, a hub and a product. No horizontal page overflow at 360, 414, 768, 1366 or 1920 px. All 385 sitemap URLs return `200` from the Workers runtime.

---

## Deploying to Cloudflare (Workers static assets)

This is a fully static Next.js export: no adapter, no Functions, no runtime. `wrangler.toml` sets the Worker name (`ai-digital-tools`) and uploads `out/` as static assets. `_headers` is generated into `out/`, so Cloudflare applies the security headers and immutable caching automatically.

**Node 22.12 or newer is required** by Wrangler 4.170+. `.nvmrc` pins Node 22 and `package.json` enforces `>=22.12.0`.

### Git integration (recommended)

1. Push the repository to GitHub/GitLab. `data_raw/` and `data/products/` are committed, so the data build runs from a clean clone.
2. In Cloudflare, create a Worker from the repo (**Workers & Pages → Create → Import a repository**).
3. Build settings:
   - **Build command:** `npm run build`
   - **Deploy command:** `npx wrangler deploy`
   - **Node version:** 22.12 or newer (`.nvmrc` is read automatically; set `NODE_VERSION=22` if the dashboard asks)
4. Environment variables: `SITE_URL`, `USD_PKR_RATE`, and optionally `GA4_ID`, `CLARITY_ID`, `SOCIAL_URLS`, `INDEXNOW_KEY`.
5. Deploy. Every push to the production branch publishes; other branches become preview deployments.

### Direct upload (no Git required)

```bash
# once per machine
npx wrangler login

# build + audit + upload
npm run deploy
```

After the first deploy, `npm run deploy:site` re-uploads an existing `out/` without rebuilding. Use `npm run cf:dev` to preview through the Workers runtime locally. Do **not** use `wrangler pages deploy` — this project is configured for Workers static assets.

### Canonical URL and custom domain

`SITE_URL` must match the final public URL **before** building, because it drives canonicals, Open Graph URLs, JSON-LD and every sitemap.

- Deploying to a free Workers URL: set `SITE_URL=https://<worker-name>.<account-subdomain>.workers.dev` in `.env` (direct upload) or in the Cloudflare dashboard (Git).
- Using the custom domain: add `aidigitaltools.pk` and `www.aidigitaltools.pk` under **Worker → Settings → Domains & Routes**, then set `SITE_URL=https://aidigitaltools.pk`, rebuild and redeploy.
- Workers `_redirects` only accepts relative source paths, so configure the `www` → apex redirect with a **Cloudflare Redirect Rule** on the zone (Cloudflare handles HTTP → HTTPS automatically).

Do **not** add an SSR adapter; the site is fully prerendered.

### After the first deploy

1. **Google Search Console** → add the property → submit `https://your-domain/sitemap-index.xml`.
2. **Bing Webmaster Tools** → add the site → submit the same sitemap index.
3. Request indexing for the home page and the top 20 hub URLs first (ChatGPT, Claude, Canva, CapCut, Netflix, Adobe, Cursor, ExpressVPN, NordVPN, YouTube Premium, Spotify, Coursera, Duolingo, etc.).
4. Run `npm run indexnow` after each deploy to push changed URLs to Bing/Yandex.
5. Validate a product, hub and category URL in the [Rich Results Test](https://search.google.com/test/rich-results) and [Schema Markup Validator](https://validator.schema.org/).
6. Check PageSpeed Insights on the home page, one hub and one product in mobile mode; targets are Lighthouse ≥ 95 across Performance, Accessibility, Best Practices and SEO.

---

## Content and pricing policy

- **WhatsApp is the only ordering channel.** Every CTA opens `wa.me/923043140460` with a prefilled message containing the plan name, price (or “please share today's price”), SKU and page URL.
- **PKR is the only real currency.** USD labels are approximate and marked with “≈”.
- **Warranty is per plan** and is taken from the product data, never invented.
- **Quote-priced plans** (56 products, e.g. high-volume Claude API credit packs) show “Live PKR quote on WhatsApp” and use `Service` schema.
- **Trademark disclaimer** appears on every product page: brands belong to their owners; AI Digital Tools is an independent reseller.

---

## Notes for maintainers

- Dynamic route `params` are Promises in Next 16: every page awaits them before use.
- `generateStaticParams` supplies every product, hub and category path; `dynamicParams = false` keeps unknown paths out of the export.
- Pagefind is imported through a variable path (`/pagefind/pagefind.js`) with `webpackIgnore` / `turbopackIgnore` so the bundler leaves it as a runtime import.
- Search only indexes pages with `data-pagefind-body` (product and hub templates), which keeps the index small and focused.
- `og:type=product` is emitted directly in the product page because Next's Metadata API only accepts standard Open Graph types.
- Satori renders a content box; the OG root uses `boxSizing: 'border-box'` so image edges are not clipped.
