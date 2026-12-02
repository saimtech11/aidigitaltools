import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SITE } from '@/config/site';
import { categoryOf } from '@/config/categories';
import { durationDays, getHubs, hubPath, type Hub } from '@/lib/catalog';
import { hubCrumbs } from '@/lib/crumbs';
import {
  breadcrumbNode,
  collectionPageNode,
  faqNode,
  organizationNode,
  serialise,
  webPageNode,
  websiteNode,
} from '@/lib/schema';
import { formatPKR, fitTitle, monthYear, shortDate, truncate } from '@/lib/format';
import { pageMetadata } from '@/lib/metadata';
import Breadcrumbs from '@/components/Breadcrumbs';
import PriceTable from '@/components/PriceTable';
import ProductCard from '@/components/ProductCard';
import Faq from '@/components/Faq';
import PriceBlock from '@/components/PriceBlock';

type HubPageProps = {
  params: Promise<{ hub: string }>;
};

export const dynamicParams = false;

export async function generateStaticParams() {
  const hubs = await getHubs();
  return hubs.map((hub) => ({ hub: hub.slug }));
}

function hubSeo(hub: Hub) {
  const min = hub.minPrice;
  const priceHeadline = min === null ? 'Live PKR Quote' : `Plans from Rs. ${min}`;
  const title = fitTitle([
    `${hub.name} Price in Pakistan – ${priceHeadline} | AI Digital Tools`,
    `${hub.name} Price in Pakistan – ${priceHeadline}`,
    `${hub.name} Price in Pakistan | AI Digital Tools`,
    `${hub.name} Price in Pakistan`,
  ]);
  const description = truncate(
    min === null
      ? `${hub.name} plans in Pakistan, quoted live in PKR. Pay with JazzCash or EasyPaisa and get delivery on WhatsApp.`
      : `${hub.name} plans in Pakistan from Rs. ${new Intl.NumberFormat('en-PK').format(min)}. Compare ${hub.products.length} plans, pay with JazzCash or EasyPaisa, delivered on WhatsApp.`,
    155,
  );
  return { title, description, min };
}

export async function generateMetadata({ params }: HubPageProps): Promise<Metadata> {
  const { hub: slug } = await params;
  const hubs = await getHubs();
  const hub = hubs.find((item) => item.slug === slug);
  if (!hub) return {};

  const { title, description } = hubSeo(hub);
  return pageMetadata({
    title,
    description,
    path: hubPath(hub.slug),
    ogImage: `/og/hub-${hub.slug}.png`,
  });
}

export default async function HubPage({ params }: HubPageProps) {
  const { hub: slug } = await params;
  const hubs = await getHubs();
  const hub = hubs.find((item) => item.slug === slug);
  if (!hub) notFound();

  const category = categoryOf(hub.category);
  const path = hubPath(hub.slug);
  const url = `${SITE.url}${path}`;
  const crumbs = hubCrumbs(hub.name, hub.slug, hub.category);
  const priced = hub.products.filter((product) => product.price_pkr !== null);
  const cheapest = priced[0] ?? null;
  const min = hub.minPrice;
  const max = hub.maxPrice;
  const longest = [...hub.products].sort(
    (a, b) => durationDays(b) - durationDays(a) || b.id - a.id,
  )[0];
  const checked = hub.products.map((product) => product.last_updated).sort().at(-1) ?? '';
  const siblings = hubs
    .filter((item) => item.category === hub.category && item.slug !== hub.slug)
    .slice(0, 4);

  const { description } = hubSeo(hub);

  const oneLine =
    min === null
      ? `${hub.name} plans at AI Digital Tools are quoted live in PKR. Tell us which plan you need on WhatsApp and we will share today's price. Payment is by JazzCash, EasyPaisa, SadaPay, NayaPay or Raast, with delivery on WhatsApp.`
      : `${hub.name} plans at AI Digital Tools start at ${formatPKR(min)} for ${cheapest?.spec.Duration ?? 'the entry plan'}. Pay with JazzCash, EasyPaisa, SadaPay, NayaPay or Raast and get delivery on WhatsApp.`;

  const faqs = [
    {
      q: `How much does ${hub.name} cost in Pakistan?`,
      a:
        min === null
          ? `${hub.name} plans are quote-priced in PKR. Message on WhatsApp with the plan you want and we will confirm today's price before you pay.`
          : `${hub.name} plans start at ${formatPKR(min)} and go up to ${formatPKR(max as number)} across ${hub.products.length} options. The cheapest is ${cheapest?.name}, and USD figures on the site are approximate.`,
    },
    {
      q: `Which ${hub.name} plan lasts the longest?`,
      a: longest
        ? `The longest plan in this hub is ${longest.name}, with ${longest.spec.Duration ?? 'the duration listed on its product page'}. You can compare every duration in the price table above.`
        : `Plan lengths vary by product. The duration for each option is listed on its product page.`,
    },
    {
      q: `Is there a warranty on ${hub.name} plans?`,
      a: cheapest
        ? `Yes. Warranty is stated on each plan; the entry plan includes ${cheapest.spec.Warranty ?? 'the warranty listed on its product page'}. If access stops working within the warranty window, message us with a screenshot and we will fix or replace it.`
        : `Warranty terms are listed on each product page. Message us on WhatsApp if you want the details for a specific plan.`,
    },
    {
      q: `How can I pay for ${hub.name} in Pakistan?`,
      a: `You can pay in PKR with ${SITE.payments.join(', ')}. No international card is required for the plans listed here.`,
    },
    {
      q: `How is ${hub.name} delivered?`,
      a: `Delivery is on WhatsApp. After your payment is confirmed, we send the account details, licence key or access instructions for the plan you ordered.`,
    },
  ];

  const schema = serialise([
    organizationNode(),
    websiteNode(),
    webPageNode({
      url,
      name: `${hub.name} Price in Pakistan`,
      description,
      dateModified: checked,
    }),
    collectionPageNode({
      url,
      name: `${hub.name} Price in Pakistan`,
      description,
      dateModified: checked,
      items: hub.products.map((product) => ({
        name: product.name,
        url: `${SITE.url}${hubPath(product.hub_slug)}${product.slug}/`,
      })),
    }),
    breadcrumbNode(crumbs, url),
    faqNode(faqs, url),
  ]);

  return (
    <>
      <div className="wrap hub" data-pagefind-body data-pagefind-meta={`brand:${hub.name}`}>
        <Breadcrumbs items={crumbs} />

        <header className="hub__head">
          <p className="eyebrow">{category.label}</p>
          <h1>
            {hub.name} Price in Pakistan <span className="h1-note">(Updated {monthYear()})</span>
          </h1>
          <p className="answer" id="answer">
            <span className="answer__label">Quick answer</span>
            {oneLine}
          </p>
          <p className="small muted">
            {hub.products.length} plans ·{' '}
            {min === null ? 'Live PKR quote' : `From ${formatPKR(min)}`} · Prices checked{' '}
            {shortDate(checked)}
          </p>
        </header>

        <section aria-labelledby="plans-heading">
          <h2 id="plans-heading">{hub.name} Plans &amp; Prices in PKR</h2>
          <PriceTable products={hub.products} caption={`${hub.name} plans compared by price`} />
        </section>

        <section className="hub__grid-section" aria-labelledby="all-plans">
          <h2 id="all-plans">All {hub.name} plans</h2>
          <div className="grid grid--cards">
            {hub.products.map((product) => (
              <ProductCard product={product} key={product.id} />
            ))}
          </div>
        </section>

        <section aria-labelledby="how-to-buy">
          <h2 id="how-to-buy">How to buy {hub.name} in Pakistan</h2>
          <ol className="steps">
            <li>
              Pick the {hub.name} plan that matches your duration and budget from the table above.
            </li>
            <li>Tap “Order on WhatsApp” and send us the plan name and SKU.</li>
            <li>Pay in PKR with {SITE.payments.join(', ')}.</li>
            <li>
              Receive your access details, key or account instructions on WhatsApp once payment is
              confirmed.
            </li>
          </ol>
          <p className="small muted">
            Prices in this table were last checked {shortDate(checked)}. USD figures are
            approximate; you always pay in PKR.
          </p>
        </section>

        <Faq heading={`${hub.name} buying questions`} faqs={faqs} id="hub-faq" />

        {siblings.length > 0 && (
          <section aria-labelledby="siblings">
            <h2 id="siblings">Other {category.label.toLowerCase()} brands</h2>
            <div className="grid grid--hubs">
              {siblings.map((sibling) => (
                <a className="sibling" href={hubPath(sibling.slug)} key={sibling.slug}>
                  <span className="sibling__name">{sibling.name}</span>
                  <span className="small muted">{sibling.products.length} plans</span>
                  <PriceBlock price={sibling.minPrice} compact />
                </a>
              ))}
            </div>
          </section>
        )}
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schema }} />
    </>
  );
}
