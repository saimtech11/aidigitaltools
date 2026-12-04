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
import { formatPKR, fitTitle, monthYear, plural, shortDate, truncate } from '@/lib/format';
import { pageMetadata } from '@/lib/metadata';
import Breadcrumbs from '@/components/Breadcrumbs';
import AnswerBox from '@/components/AnswerBox';
import BrandCard from '@/components/BrandCard';
import Logo from '@/components/Logo';
import PriceTable from '@/components/PriceTable';
import Faq from '@/components/Faq';
import Icon from '@/components/Icon';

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
  const compareIds = hub.products.slice(0, 3).map((product) => product.id);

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
      <div className="wrap" data-pagefind-body data-pagefind-meta={`brand:${hub.name}`}>
        <Breadcrumbs items={crumbs} />

        <header className="hub-head hub-head--logo">
          <div className="hub-head__title">
            <Logo slug={hub.slug} name={hub.name} size={56} />
            <div>
              <p className="eyebrow">{category.label}</p>
              <h1>
                {hub.name} Price in Pakistan{' '}
                <span className="h1-note">(Updated {monthYear()})</span>
              </h1>
            </div>
          </div>
          <AnswerBox answer={oneLine} />
          <ul className="trust-line">
            <li>
              <Icon name="card" size={16} />
              Pay in PKR locally
            </li>
            <li>
              <Icon name="clock" size={16} />
              Delivery on WhatsApp
            </li>
            <li>
              <Icon name="shield" size={16} />
              Warranty shown upfront
            </li>
          </ul>
          <p className="hub__meta">
            {hub.products.length} {plural(hub.products.length, 'plan')} ·{' '}
            {min === null ? 'Live PKR quote' : `From ${formatPKR(min)}`} · Prices checked{' '}
            {shortDate(checked)}
          </p>
        </header>

        <section className="hub-section" aria-labelledby="plans-heading">
          <h2 id="plans-heading">Available Plans &amp; Pricing</h2>
          <div className="price-card">
            <PriceTable products={hub.products} caption={`${hub.name} plans compared by price`} />
          </div>
        </section>

        <section className="hub-section" aria-labelledby="how-to-buy">
          <h2 id="how-to-buy">How to buy {hub.name} in Pakistan</h2>
          <ol className="hub-steps">
            <li>
              <span>
                Pick the {hub.name} plan that matches your duration and budget from the table above.
              </span>
            </li>
            <li>
              <span>Tap “Order on WhatsApp” and send us the plan name and SKU.</span>
            </li>
            <li>
              <span>Pay in PKR with {SITE.payments.join(', ')}.</span>
            </li>
            <li>
              <span>
                Receive your access details, key or account instructions on WhatsApp once payment is
                confirmed.
              </span>
            </li>
          </ol>
          <p className="small muted">
            Prices in this table were last checked {shortDate(checked)}. USD figures are
            approximate; you always pay in PKR.
          </p>
        </section>

        {compareIds.length > 1 && (
          <section className="hub-section" aria-labelledby="hub-compare">
            <h2 id="hub-compare">Compare {hub.name} plans</h2>
            <p className="prose">
              Not sure which duration fits? Open the comparison tool to see {hub.name} plans side by
              side — price, duration, warranty and cost per month.
            </p>
            <p>
              <a className="view-all" href={`/compare/#plans=${compareIds.join(',')}`}>
                Compare {hub.name} plans side by side →
              </a>
            </p>
          </section>
        )}

        <Faq heading={`${hub.name} buying questions`} faqs={faqs} id="hub-faq" />

        {siblings.length > 0 && (
          <section className="hub-section" aria-labelledby="siblings">
            <h2 id="siblings">Other brands in {category.label}</h2>
            <div className="cat-grid cat-grid--brands">
              {siblings.map((sibling) => (
                <BrandCard
                  hub={{
                    slug: sibling.slug,
                    name: sibling.name,
                    count: sibling.products.length,
                    minPrice: sibling.minPrice,
                  }}
                  key={sibling.slug}
                />
              ))}
            </div>
          </section>
        )}
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schema }} />
    </>
  );
}
