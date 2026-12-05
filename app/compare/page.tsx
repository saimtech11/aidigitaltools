import type { Metadata } from 'next';
import { SITE } from '@/config/site';
import { allProducts, durationDays, getHubs, isOrderable, type CatalogProduct, type Hub } from '@/lib/catalog';
import { pageCrumbs } from '@/lib/crumbs';
import {
  breadcrumbNode,
  organizationNode,
  serialise,
  webPageNode,
  websiteNode,
} from '@/lib/schema';
import { shortDate, formatPKR } from '@/lib/format';
import { pageMetadata } from '@/lib/metadata';
import { toPlanRow } from '@/lib/plans';
import { waLink } from '@/lib/wa';
import Breadcrumbs from '@/components/Breadcrumbs';
import CompareClient from '@/components/CompareClient';
import PriceBlock from '@/components/PriceBlock';

const path = '/compare/';
const title = 'Compare AI Tools & Plans in Pakistan | AI Digital Tools';
const description =
  'Compare AI tools, streaming and software plans side by side in Pakistan: price, duration, warranty, account type and cost per month. Fixed PKR prices.';

export const metadata: Metadata = pageMetadata({
  title,
  description,
  path,
  ogImage: '/og/compare.png',
});

const curatedPairs: [string, string][] = [
  ['chatgpt', 'google-gemini'],
  ['nordvpn', 'expressvpn'],
  ['canva', 'capcut'],
  ['netflix', 'prime-video'],
  ['spotify', 'apple-music'],
  ['coursera', 'udemy'],
  ['cursor', 'replit'],
  ['claude-api', 'grok-api'],
  ['adobe', 'figma'],
  ['surfshark', 'proton'],
];

function pickPlan(hub: Hub | undefined) {
  if (!hub) return null;
  return hub.products.find((product) => product.price_pkr !== null) ?? hub.products[0] ?? null;
}

function monthlyCost(plan: CatalogProduct): number | null {
  if (plan.price_pkr === null) return null;
  const days = durationDays(plan);
  if (days <= 0) return null;
  return Math.round((plan.price_pkr / days) * 30);
}

function CuratedTable({ a, b }: { a: NonNullable<ReturnType<typeof pickPlan>>; b: NonNullable<ReturnType<typeof pickPlan>> }) {
  const order = (plan: typeof a) => {
    const external = isOrderable(plan.availability);
    return {
      href: external
        ? waLink({
            name: plan.name,
            price: plan.price_pkr,
            url: `${SITE.url}/${plan.hub_slug}/${plan.slug}/`,
          })
        : `/${plan.hub_slug}/${plan.slug}/`,
      external,
    };
  };
  const linkA = order(a);
  const linkB = order(b);
  const monthlyA = monthlyCost(a);
  const monthlyB = monthlyCost(b);
  const lowestMonthly =
    monthlyA !== null && monthlyB !== null ? Math.min(monthlyA, monthlyB) : null;

  return (
    <div className="table-wrap">
      <table className="price-table compare-table">
        <caption>
          {a.brand} vs {b.brand} — cheapest listed plan from each
        </caption>
        <thead>
          <tr>
            <th scope="col">
              <span className="visually-hidden">Feature</span>
            </th>
            <th scope="col">
              <a href={`/${a.hub_slug}/`}>{a.brand}</a>
              <span className="small muted" style={{ display: 'block', fontWeight: 400 }}>
                {a.name}
              </span>
            </th>
            <th scope="col">
              <a href={`/${b.hub_slug}/`}>{b.brand}</a>
              <span className="small muted" style={{ display: 'block', fontWeight: 400 }}>
                {b.name}
              </span>
            </th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">Price</th>
            <td className="num" data-plan={a.name}>
              <PriceBlock price={a.price_pkr} compact />
            </td>
            <td className="num" data-plan={b.name}>
              <PriceBlock price={b.price_pkr} compact />
            </td>
          </tr>
          <tr>
            <th scope="row">Duration</th>
            <td data-plan={a.name}>{a.spec.Duration ?? '—'}</td>
            <td data-plan={b.name}>{b.spec.Duration ?? '—'}</td>
          </tr>
          <tr>
            <th scope="row">Cost per month</th>
            <td className="num" data-plan={a.name}>
              {monthlyA === null ? '—' : formatPKR(monthlyA)}
              {monthlyA !== null && monthlyA === lowestMonthly && (
                <span className="lowest-tag">Lowest per month</span>
              )}
            </td>
            <td className="num" data-plan={b.name}>
              {monthlyB === null ? '—' : formatPKR(monthlyB)}
              {monthlyB !== null && monthlyB === lowestMonthly && (
                <span className="lowest-tag">Lowest per month</span>
              )}
            </td>
          </tr>
          <tr>
            <th scope="row">Warranty</th>
            <td className="warranty-cell" data-plan={a.name}>{a.spec.Warranty ?? '—'}</td>
            <td className="warranty-cell" data-plan={b.name}>{b.spec.Warranty ?? '—'}</td>
          </tr>
          <tr>
            <th scope="row">Account type</th>
            <td data-plan={a.name}>{a.spec.Type ?? '—'}</td>
            <td data-plan={b.name}>{b.spec.Type ?? '—'}</td>
          </tr>
          <tr>
            <th scope="row">Delivery</th>
            <td data-plan={a.name}>On WhatsApp</td>
            <td data-plan={b.name}>On WhatsApp</td>
          </tr>
          <tr>
            <th scope="row">Order</th>
            <td data-plan={a.name}>
              <a
                className="order-link"
                href={linkA.href}
                rel={linkA.external ? 'noopener noreferrer' : undefined}
              >
                {linkA.external ? 'Order on WhatsApp' : 'View plan'}
              </a>
            </td>
            <td data-plan={b.name}>
              <a
                className="order-link"
                href={linkB.href}
                rel={linkB.external ? 'noopener noreferrer' : undefined}
              >
                {linkB.external ? 'Order on WhatsApp' : 'View plan'}
              </a>
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export default async function ComparePage() {
  const products = await allProducts();
  const hubs = await getHubs();
  const hubMap = new Map(hubs.map((hub) => [hub.slug, hub]));
  const rows = products.map(toPlanRow);
  const crumbs = pageCrumbs('Compare plans', path);
  const url = `${SITE.url}${path}`;
  const checked = products.map((product) => product.last_updated).sort().at(-1) ?? '';

  const schema = serialise([
    organizationNode(),
    websiteNode(),
    webPageNode({
      url,
      name: title,
      description,
      dateModified: checked,
    }),
    breadcrumbNode(crumbs, url),
  ]);

  const curated = curatedPairs
    .map(([aSlug, bSlug]) => {
      const a = pickPlan(hubMap.get(aSlug));
      const b = pickPlan(hubMap.get(bSlug));
      return a && b ? { a, b } : null;
    })
    .filter((entry): entry is { a: NonNullable<ReturnType<typeof pickPlan>>; b: NonNullable<ReturnType<typeof pickPlan>> } => Boolean(entry));

  return (
    <>
      <div className="wrap page">
        <Breadcrumbs items={crumbs} />
        <h1>Compare AI Tools &amp; Subscriptions in Pakistan</h1>
        <p className="lede">
          Put up to three plans side by side — price, duration, warranty, account type and cost per
          month. Every plan is priced in PKR and ordered on WhatsApp.
        </p>
        <p className="ledger-note">
          Prices checked {shortDate(checked)}. USD figures are approximate; the amount you pay is
          always in PKR.
        </p>

        <CompareClient rows={rows} />

        <section className="compare-curated" aria-labelledby="curated-heading">
          <h2 id="curated-heading">Popular plan comparisons</h2>
          <p>
            These comparisons use the cheapest listed plan from each brand. Open any pair in the
            tool above to change the durations or add a third plan.
          </p>

          {curated.map(({ a, b }) => (
            <div key={`${a.hub_slug}-${b.hub_slug}`}>
              <h3>
                {a.brand} vs {b.brand}
              </h3>
              <CuratedTable a={a} b={b} />
              <p className="small muted">
                {a.brand} from {a.price_pkr === null ? 'a live quote' : formatPKR(a.price_pkr)} ·{' '}
                {b.brand} from {b.price_pkr === null ? 'a live quote' : formatPKR(b.price_pkr)} ·{' '}
                <a href={`/compare/#plans=${a.id},${b.id}`}>Compare these plans →</a>
              </p>
            </div>
          ))}
        </section>

        <section className="section section--tight" aria-labelledby="compare-links">
          <div className="section-head">
            <h2 id="compare-links">Browse and compare</h2>
          </div>
          <ul className="related-list">
            <li>
              <a href="/price-list/">Full price list</a>
            </li>
            <li>
              <a href="/tools/">All tools A–Z</a>
            </li>
            <li>
              <a href="/category/ai-chat-assistants/">AI chatbots</a>
            </li>
            <li>
              <a href="/category/vpn-security/">VPN &amp; security</a>
            </li>
            <li>
              <a href="/blog/">Buying guides</a>
            </li>
          </ul>
        </section>
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schema }} />
    </>
  );
}
