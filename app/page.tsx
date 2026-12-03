import type { Metadata } from 'next';
import { SITE } from '@/config/site';
import { CATEGORIES } from '@/config/categories';
import {
  allProducts,
  categoryPath,
  getHubs,
  hubPath,
  minPriceOf,
  type Hub,
} from '@/lib/catalog';
import { monthYear, plural, shortDate } from '@/lib/format';
import {
  faqNode,
  itemListNode,
  organizationNode,
  serialise,
  webPageNode,
  websiteNode,
} from '@/lib/schema';
import { pageMetadata } from '@/lib/metadata';
import { waGeneric } from '@/lib/wa';
import PriceBlock from '@/components/PriceBlock';
import PriceTable from '@/components/PriceTable';
import Faq from '@/components/Faq';
import Icon from '@/components/Icon';
import WaIcon from '@/components/WaIcon';

export const metadata: Metadata = pageMetadata({
  title: 'AI Digital Tools – ChatGPT, Canva, Netflix & More in Pakistan',
  description:
    'Buy ChatGPT Plus, Canva Pro, CapCut Pro, Netflix and 260+ AI tools in Pakistan. Pay in PKR with JazzCash or EasyPaisa. Delivery on WhatsApp.',
  path: '/',
  ogImage: '/og/home.png',
});

const faqs = [
  {
    q: 'Do I need an international credit or debit card?',
    a: `No. You pay in PKR with ${SITE.payments.join(', ')}. None of the plans on this site requires a foreign card at checkout.`,
  },
  {
    q: 'How do I place an order?',
    a: 'Pick a plan, tap “Order on WhatsApp”, and send the prefilled message. We reply with payment details and confirm the total in PKR before you pay.',
  },
  {
    q: 'Is AI Digital Tools an official reseller for these brands?',
    a: 'No. AI Digital Tools is an independent reseller. Each product page states the exact plan type — prepared account, invite, shared slot, key or credit top-up — and we are not affiliated with or endorsed by the brands.',
  },
  {
    q: 'How is my order delivered?',
    a: 'Delivery is digital, on WhatsApp. After payment is confirmed we send the account details, activation key or access instructions for the plan you ordered.',
  },
  {
    q: 'What warranty do I get?',
    a: 'Warranty is listed on every product page and differs by plan. If access stops working inside the warranty window, message us with a screenshot and we will fix or replace it.',
  },
  {
    q: 'Do you deliver across Pakistan?',
    a: 'Yes. Everything is delivered digitally on WhatsApp, so the same process works whether you are in Karachi, Lahore, Islamabad or anywhere else in Pakistan.',
  },
];

const heroPriceSlugs = [
  'chatgpt',
  'canva',
  'capcut',
  'netflix',
  'google-gemini',
  'nordvpn',
];

const comparisonSlugs = [
  'chatgpt',
  'canva',
  'capcut',
  'netflix',
  'youtube-premium',
  'google-gemini',
  'nordvpn',
  'cursor',
];

export default async function HomePage() {
  const products = await allProducts();
  const hubs = await getHubs();
  const hubMap = new Map(hubs.map((hub) => [hub.slug, hub]));

  const counts = new Map<string, number>();
  const minByCat = new Map<string, number | null>();
  for (const cat of CATEGORIES) {
    const items = products.filter((product) => product.category === cat.slug);
    counts.set(cat.slug, items.length);
    minByCat.set(cat.slug, minPriceOf(items));
  }

  const checked = products.map((product) => product.last_updated).sort().at(-1) ?? '';
  const hubCountByCat = new Map<string, number>();
  for (const hub of hubs) {
    hubCountByCat.set(hub.category, (hubCountByCat.get(hub.category) ?? 0) + 1);
  }

  const heroPrices = heroPriceSlugs
    .map((slug) => hubMap.get(slug))
    .filter((hub): hub is Hub => Boolean(hub));

  const comparisonProducts = comparisonSlugs
    .map((slug) => hubMap.get(slug)?.products.find((product) => product.price_pkr !== null))
    .filter((product): product is NonNullable<typeof product> => Boolean(product));

  const schema = serialise([
    organizationNode(),
    websiteNode(),
    webPageNode({
      url: `${SITE.url}/`,
      name: 'AI Digital Tools – Premium AI tools and subscriptions in Pakistan',
      description:
        'Buy ChatGPT Plus, Canva Pro, CapCut Pro, Netflix, VPNs and 260+ digital tools in Pakistan. Pay in PKR with JazzCash or EasyPaisa and get delivery on WhatsApp.',
      dateModified: checked,
    }),
    itemListNode(
      CATEGORIES.map((cat) => ({ name: cat.label, url: `${SITE.url}${categoryPath(cat.slug)}` })),
      `${SITE.url}/`,
    ),
    faqNode(faqs, `${SITE.url}/`),
  ]);

  return (
    <div className="home">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schema }} />

      <section className="hero">
        <div className="wrap hero__grid">
          <div className="hero__text">
            <p className="hero__eyebrow">Fixed PKR pricing · WhatsApp delivery</p>
            <h1>Premium AI Tools &amp; Subscriptions in Pakistan — Pay in PKR</h1>
            <p className="lead">
              ChatGPT Plus, Canva Pro, CapCut Pro, Netflix, VPNs and 260+ tools. Pay with JazzCash or
              EasyPaisa, get it on WhatsApp — no international card needed.
            </p>
            <button
              type="button"
              className="hero-search"
              data-search-open
              aria-label="Search all tools"
            >
              <Icon name="search" size={18} />
              <span>Search ChatGPT, Canva, Netflix, VPN…</span>
            </button>
            <div className="hero__cta">
              <a className="btn btn--brand" href="/price-list/">
                Browse Full Price List
                <Icon name="arrow-right" size={17} />
              </a>
              <a className="btn btn--cta" href={waGeneric()} rel="noopener noreferrer">
                <WaIcon size={17} />
                Ask on WhatsApp
              </a>
            </div>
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
          </div>

          <aside className="hero-prices" aria-labelledby="starting-prices">
            <p className="hero-prices__label" id="starting-prices">
              Today&apos;s starting prices
            </p>
            {heroPrices.map((hub) => (
              <a className="price-row" href={hubPath(hub.slug)} key={hub.slug}>
                <span>{hub.name}</span>
                <span className="leader" />
                <PriceBlock price={hub.minPrice} compact />
              </a>
            ))}
            <p className="small muted" style={{ marginTop: 'var(--s-3)' }}>
              {products.length} {plural(products.length, 'plan')} · {hubs.length}{' '}
              {plural(hubs.length, 'brand')} · {CATEGORIES.length}{' '}
              {plural(CATEGORIES.length, 'category', 'categories')}
            </p>
          </aside>
        </div>
      </section>

      <div className="wrap">
        <div className="verified-bar">
          <span className="verified-bar__status">
            <span className="verified-bar__dot" />
            Prices verified &amp; updated: {shortDate(checked)} · {monthYear()}
          </span>
          <span>
            Independent reseller — not affiliated with or endorsed by the brands listed.
          </span>
        </div>
      </div>

      {CATEGORIES.map((cat, index) => {
        const catHubs = hubs
          .filter((hub) => hub.category === cat.slug)
          .sort((a, b) => b.products.length - a.products.length || a.name.localeCompare(b.name));
        const visible = catHubs.slice(0, 9);
        const hidden = catHubs.slice(9);

        return (
          <section className="cat-section" key={cat.slug} aria-labelledby={`cat-${cat.slug}`}>
            <div className="wrap">
              <div className="cat-section__head">
                <span className="index-num">{String(index + 1).padStart(2, '0')}</span>
                <h2 id={`cat-${cat.slug}`}>{cat.label}</h2>
                <span className="cat-count">
                  {counts.get(cat.slug) ?? 0} {plural(counts.get(cat.slug) ?? 0, 'plan')} ·{' '}
                  {hubCountByCat.get(cat.slug) ?? 0}{' '}
                  {plural(hubCountByCat.get(cat.slug) ?? 0, 'brand')}
                </span>
              </div>
              <div className="cat-section__intro">
                <p>{cat.blurb}</p>
                <a className="view-all" href={categoryPath(cat.slug)}>
                  View all {cat.label} →
                </a>
              </div>

              <div className="brand-index">
                {visible.map((hub) => (
                  <a className="brand-row" href={hubPath(hub.slug)} key={hub.slug}>
                    <span className="brand-row__name">{hub.name}</span>
                    <span className="brand-row__meta">
                      {hub.products.length} {plural(hub.products.length, 'plan')}
                      {minByCat.get(cat.slug) !== null && hub.minPrice !== null
                        ? ` · from Rs. ${hub.minPrice.toLocaleString('en-PK')}`
                        : ' · live quote'}
                    </span>
                    <span className="brand-row__arrow" aria-hidden="true">
                      <Icon name="arrow-right" size={16} />
                    </span>
                  </a>
                ))}
              </div>

              {hidden.length > 0 && (
                <details className="brand-more">
                  <summary>
                    Show all {catHubs.length} {plural(catHubs.length, 'brand')}
                  </summary>
                  <div className="brand-index">
                    {hidden.map((hub) => (
                      <a className="brand-row" href={hubPath(hub.slug)} key={hub.slug}>
                        <span className="brand-row__name">{hub.name}</span>
                        <span className="brand-row__meta">
                          {hub.products.length} {plural(hub.products.length, 'plan')}
                          {hub.minPrice !== null
                            ? ` · from Rs. ${hub.minPrice.toLocaleString('en-PK')}`
                            : ' · live quote'}
                        </span>
                        <span className="brand-row__arrow" aria-hidden="true">
                          <Icon name="arrow-right" size={16} />
                        </span>
                      </a>
                    ))}
                  </div>
                </details>
              )}
            </div>
          </section>
        );
      })}

      <section className="section" aria-labelledby="compare-heading">
        <div className="wrap">
          <div className="section-head">
            <h2 id="compare-heading">Popular tool comparisons</h2>
            <a className="view-all" href="/price-list/">
              See the full price list →
            </a>
          </div>
          <PriceTable
            products={comparisonProducts}
            caption="Popular plans compared by price, duration and warranty"
          />
        </div>
      </section>

      <section className="section" aria-labelledby="how-heading">
        <div className="wrap">
          <h2 id="how-heading">How ordering works</h2>
          <ol className="how-steps">
            <li>
              <div>
                <strong>Choose your plan</strong>
                <p>Open the brand page, compare durations and warranty, and pick the plan that fits the job.</p>
              </div>
            </li>
            <li>
              <div>
                <strong>Pay in PKR</strong>
                <p>
                  Send the order on WhatsApp. We confirm the total, then you pay with{' '}
                  {SITE.payments.join(', ')}.
                </p>
              </div>
            </li>
            <li>
              <div>
                <strong>Receive it on WhatsApp</strong>
                <p>
                  Once payment is confirmed, we deliver your account details, key or access
                  instructions on WhatsApp.
                </p>
              </div>
            </li>
          </ol>
        </div>
      </section>

      <section className="section" aria-labelledby="why-heading">
        <div className="wrap">
          <h2 id="why-heading">Why buyers in Pakistan use AI Digital Tools</h2>
          <div className="why-grid">
            <div>
              <strong>No dollar card needed.</strong>
              <p>Every plan is priced and paid in PKR, with no foreign checkout page.</p>
            </div>
            <div>
              <strong>Local wallets.</strong>
              <p>{SITE.payments.join(', ')} — the methods already on your phone.</p>
            </div>
            <div>
              <strong>Warranty in writing.</strong>
              <p>The warranty for each plan is stated on its product page before you pay.</p>
            </div>
            <div>
              <strong>Human support.</strong>
              <p>Questions, setup help and replacements are handled on WhatsApp.</p>
            </div>
          </div>
        </div>
      </section>

      <div className="wrap">
        <Faq heading="Frequently asked questions" faqs={faqs} id="home-faq" />
      </div>
    </div>
  );
}
