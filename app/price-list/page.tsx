import type { Metadata } from 'next';
import { SITE } from '@/config/site';
import { CATEGORIES } from '@/config/categories';
import { allProducts } from '@/lib/catalog';
import { pageCrumbs } from '@/lib/crumbs';
import {
  breadcrumbNode,
  collectionPageNode,
  organizationNode,
  serialise,
  webPageNode,
  websiteNode,
} from '@/lib/schema';
import { monthYear, plural, shortDate } from '@/lib/format';
import { pageMetadata } from '@/lib/metadata';
import { toPlanRow } from '@/lib/plans';
import Breadcrumbs from '@/components/Breadcrumbs';
import PlanExplorer from '@/components/PlanExplorer';

const path = '/price-list/';
const title = 'AI Tools Price List in Pakistan | AI Digital Tools';
const description =
  'The full AI Digital Tools price list for Pakistan: ChatGPT, Canva, CapCut, Netflix, VPNs and 260+ plans with fixed PKR prices, durations and warranty.';

export const metadata: Metadata = pageMetadata({
  title,
  description,
  path,
  ogImage: '/og/price-list.png',
});

export const dynamicParams = false;

export default async function PriceListPage() {
  const products = await allProducts();
  const rows = products.map(toPlanRow);
  const crumbs = pageCrumbs('Price list', path);
  const url = `${SITE.url}${path}`;
  const checked = products.map((product) => product.last_updated).sort().at(-1) ?? '';
  const priced = products.filter((product) => product.price_pkr !== null).length;

  const schema = serialise([
    organizationNode(),
    websiteNode(),
    webPageNode({
      url,
      name: title,
      description,
      dateModified: checked,
    }),
    collectionPageNode({
      url,
      name: 'AI tools and subscription price list in Pakistan',
      description,
      dateModified: checked,
      items: products.map((product) => ({
        name: product.name,
        url: `${SITE.url}/${product.hub_slug}/${product.slug}/`,
      })),
    }),
    breadcrumbNode(crumbs, url),
  ]);

  return (
    <>
      <div className="wrap">
        <Breadcrumbs items={crumbs} />

        <header className="ledger-head">
          <h1>AI Tools &amp; Subscription Price List in Pakistan</h1>
          <p className="lede">
            Every plan on AI Digital Tools in one table — fixed PKR prices, durations, warranty and
            a direct WhatsApp link. Filter by tool, category, duration or price band.
          </p>
          <p className="ledger-note">
            Prices verified &amp; updated: {shortDate(checked)} · {monthYear()} · {rows.length}{' '}
            {plural(rows.length, 'plan')}
            ({priced} with a fixed price) · Payment by {SITE.payments.join(', ')}.
          </p>
        </header>

        <PlanExplorer
          rows={rows}
          mode="price-list"
          categories={CATEGORIES.map((category) => ({ slug: category.slug, label: category.label }))}
        />
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schema }} />
    </>
  );
}
