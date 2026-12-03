import type { Metadata } from 'next';
import { SITE } from '@/config/site';
import { categoryOf } from '@/config/categories';
import { allProducts, getHubs, hubPath } from '@/lib/catalog';
import { pageCrumbs } from '@/lib/crumbs';
import {
  breadcrumbNode,
  collectionPageNode,
  organizationNode,
  serialise,
  webPageNode,
  websiteNode,
} from '@/lib/schema';
import { pageMetadata } from '@/lib/metadata';
import Breadcrumbs from '@/components/Breadcrumbs';
import PriceBlock from '@/components/PriceBlock';
import ToolsFilter from '@/components/ToolsFilter';

const path = '/tools/';
const title = 'All AI & Digital Tools in Pakistan (A–Z) | AI Digital Tools';
const description = `Browse all 266 digital subscriptions and AI tools available in Pakistan, A to Z. Prices in PKR, payment by JazzCash or EasyPaisa, delivery on WhatsApp.`;

export const metadata: Metadata = pageMetadata({
  title,
  description,
  path,
  ogImage: '/og/tools.png',
});

export default async function ToolsPage() {
  const products = await allProducts();
  const hubs = await getHubs();
  const crumbs = pageCrumbs('All tools', path);
  const url = `${SITE.url}${path}`;

  const groups = new Map<string, typeof products>();
  for (const product of products) {
    const letter = product.name.replace(/^[^A-Za-z0-9]+/, '').charAt(0).toUpperCase() || '#';
    if (!groups.has(letter)) groups.set(letter, []);
    groups.get(letter)!.push(product);
  }
  const alphabet = [...groups.keys()].sort((a, b) => a.localeCompare(b));

  const schema = serialise([
    organizationNode(),
    websiteNode(),
    webPageNode({
      url,
      name: title,
      description,
      dateModified: products.map((product) => product.last_updated).sort().at(-1),
    }),
    collectionPageNode({
      url,
      name: 'All AI and digital tools in Pakistan',
      description,
      dateModified: products.map((product) => product.last_updated).sort().at(-1) ?? '',
      items: products.map((product) => ({
        name: product.name,
        url: `${SITE.url}/${product.hub_slug}/${product.slug}/`,
      })),
    }),
    breadcrumbNode(crumbs, url),
  ]);

  return (
    <>
      <div className="wrap tools">
        <Breadcrumbs items={crumbs} />
        <h1>All AI &amp; Digital Tools in Pakistan (A–Z)</h1>
        <p className="lede">
          Every plan on AI Digital Tools, in one list. Filter by tool or brand name, then open the
          plan for prices, warranty and payment details. All prices are in PKR.
        </p>
        <p className="ledger-note">
          Looking for one table? Open the <a href="/price-list/">full price list</a> or{' '}
          <a href="/compare/">compare plans side by side</a>.
        </p>

        <ToolsFilter total={products.length} />

        <nav className="alpha" aria-label="Jump to letter">
          {alphabet.map((letter) => (
            <a href={`#letter-${letter}`} key={letter}>
              {letter}
            </a>
          ))}
        </nav>

        {alphabet.map((letter) => (
          <section className="letter-group" id={`letter-${letter}`} data-letter key={letter}>
            <h2>{letter}</h2>
            <ul className="tool-list">
              {groups.get(letter)!.map((product) => {
                const category = categoryOf(product.category);
                return (
                  <li
                    data-search={`${product.name} ${product.brand} ${category.label}`.toLowerCase()}
                    key={product.id}
                  >
                    <a href={`/${product.hub_slug}/${product.slug}/`}>
                      <span className="tool-name">{product.name}</span>
                      <span className="tool-meta small muted">
                        {product.brand} · {category.label}
                      </span>
                    </a>
                    <PriceBlock price={product.price_pkr} compact />
                  </li>
                );
              })}
            </ul>
          </section>
        ))}

        <section id="hubs" className="hubs-index">
          <h2>All {hubs.length} brands</h2>
          <ul className="related-list">
            {hubs.map((hub) => (
              <li key={hub.slug}>
                <a href={hubPath(hub.slug)}>
                  {hub.name} ({hub.products.length})
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schema }} />
    </>
  );
}
