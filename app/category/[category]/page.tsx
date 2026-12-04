import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SITE } from '@/config/site';
import { CATEGORIES, type Category } from '@/config/categories';
import { allProducts, categoryPath, getHubs, minPriceOf } from '@/lib/catalog';
import { categoryCrumbs } from '@/lib/crumbs';
import {
  breadcrumbNode,
  collectionPageNode,
  faqNode,
  organizationNode,
  serialise,
  webPageNode,
  websiteNode,
} from '@/lib/schema';
import { formatPKR, fitTitle, plural, shortDate, truncate } from '@/lib/format';
import { pageMetadata } from '@/lib/metadata';
import { toPlanRow } from '@/lib/plans';
import { categoryIcon } from '@/lib/category-icons';
import Breadcrumbs from '@/components/Breadcrumbs';
import BrandCard from '@/components/BrandCard';
import Icon from '@/components/Icon';
import PlanExplorer from '@/components/PlanExplorer';
import Faq from '@/components/Faq';

type CategoryPageProps = {
  params: Promise<{ category: string }>;
};

export const dynamicParams = false;

export async function generateStaticParams() {
  return CATEGORIES.map((category) => ({ category: category.slug }));
}

function categorySeo(category: Category, min: number | null, count: number) {
  const title = fitTitle([category.title, `${category.short} | AI Digital Tools`, category.short]);
  const description = truncate(
    min === null
      ? `${category.short} in Pakistan with live PKR quotes. Pay with JazzCash or EasyPaisa and get delivery on WhatsApp.`
      : `${category.short} in Pakistan from ${formatPKR(min)}. Compare ${count} plans, pay with JazzCash or EasyPaisa, delivered on WhatsApp.`,
    155,
  );
  return { title, description };
}

export async function generateMetadata({ params }: CategoryPageProps): Promise<Metadata> {
  const { category: slug } = await params;
  const category = CATEGORIES.find((item) => item.slug === slug);
  if (!category) return {};

  const products = await allProducts();
  const items = products.filter((product) => product.category === category.slug);
  const min = minPriceOf(items);
  const { title, description } = categorySeo(category, min, items.length);

  return pageMetadata({
    title,
    description,
    path: categoryPath(category.slug),
    ogImage: `/og/category-${category.slug}.png`,
  });
}

export default async function CategoryPage({ params }: CategoryPageProps) {
  const { category: slug } = await params;
  const category = CATEGORIES.find((item) => item.slug === slug);
  if (!category) notFound();

  const products = await allProducts();
  const hubs = await getHubs();
  const items = products.filter((product) => product.category === category.slug);
  const categoryHubs = hubs
    .filter((hub) => hub.category === category.slug)
    .sort((a, b) => b.products.length - a.products.length || a.name.localeCompare(b.name));
  const min = minPriceOf(items);
  const path = categoryPath(category.slug);
  const url = `${SITE.url}${path}`;
  const crumbs = categoryCrumbs(category.slug, category.label);
  const checked = items.map((product) => product.last_updated).sort().at(-1) ?? '';
  const { description } = categorySeo(category, min, items.length);

  const faqs = [
    {
      q: `How much do ${category.label.toLowerCase()} cost in Pakistan?`,
      a:
        min === null
          ? `Plans in this category are quote-priced in PKR. Message on WhatsApp with the tool you need and we will confirm today's price.`
          : `Prices in this category start at ${formatPKR(min)} across ${items.length} ${plural(items.length, 'plan')}. USD figures are approximate; the amount you pay is always in PKR.`,
    },
    {
      q: `Which brands are available in this category?`,
      a: `${categoryHubs
        .slice(0, 6)
        .map((hub) => hub.name)
        .join(', ')} and more. Every brand page lists its plans, durations, warranty and current PKR prices.`,
    },
    {
      q: `Can I pay with JazzCash or EasyPaisa?`,
      a: `Yes. ${SITE.payments.join(', ')} are accepted. No international card is needed to order any plan in this category.`,
    },
    {
      q: `How is the order delivered?`,
      a: `After payment is confirmed, delivery is handled on WhatsApp. You receive the account details, activation key or access instructions for the plan you ordered.`,
    },
  ];

  const schema = serialise([
    organizationNode(),
    websiteNode(),
    webPageNode({ url, name: category.title, description, dateModified: checked }),
    collectionPageNode({
      url,
      name: category.title,
      description,
      dateModified: checked,
      items: items.map((product) => ({
        name: product.name,
        url: `${SITE.url}/${product.hub_slug}/${product.slug}/`,
      })),
    }),
    breadcrumbNode(crumbs, url),
    faqNode(faqs, url),
  ]);

  const related = CATEGORIES.filter((item) => item.slug !== category.slug).slice(0, 4);

  return (
    <>
      <div className="wrap">
        <Breadcrumbs items={crumbs} />

        <header className="category-head">
          <span className="cat-icon cat-icon--lg" aria-hidden="true">
            <Icon name={categoryIcon(category.slug)} size={24} />
          </span>
          <h1>{category.h1}</h1>
          <p className="lede">{category.blurb}</p>
          <p className="muted small">
            {items.length} {plural(items.length, 'plan')} across{' '}
            {categoryHubs.length} {plural(categoryHubs.length, 'brand')}
            {min !== null && ` · From ${formatPKR(min)}`} · Prices checked {shortDate(checked)}
          </p>
        </header>

        <section aria-labelledby="brands-heading">
          <h2 id="brands-heading" className="explorer-heading">
            Brands in {category.label}
          </h2>
          <div className="cat-grid cat-grid--brands">
            {categoryHubs.map((hub) => (
              <BrandCard
                hub={{
                  slug: hub.slug,
                  name: hub.name,
                  count: hub.products.length,
                  minPrice: hub.minPrice,
                }}
                key={hub.slug}
              />
            ))}
          </div>
        </section>

        <h2 className="explorer-heading mt-7">All {category.label} plans</h2>
        <PlanExplorer rows={items.map(toPlanRow)} mode="category" />

        <Faq heading={`${category.label} buying questions`} faqs={faqs} id="category-faq" />

        <section className="section section--tight" aria-labelledby="related-cats">
          <div className="section-head">
            <h2 id="related-cats">Related categories</h2>
          </div>
          <ul className="related-list">
            {related.map((item) => (
              <li key={item.slug}>
                <a href={categoryPath(item.slug)}>{item.label}</a>
              </li>
            ))}
            <li>
              <a href="/price-list/">Full price list</a>
            </li>
            <li>
              <a href="/tools/">All tools A–Z</a>
            </li>
          </ul>
        </section>
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schema }} />
    </>
  );
}
