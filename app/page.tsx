import type { Metadata } from 'next';
import { SITE } from '@/config/site';
import { CATEGORIES } from '@/config/categories';
import { allProducts, categoryPath, getHubs, hubPath, type Hub } from '@/lib/catalog';
import { monthYear, shortDate } from '@/lib/format';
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
import Faq from '@/components/Faq';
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

const popularSlugs = [
  'chatgpt',
  'canva',
  'capcut',
  'netflix',
  'google-gemini',
  'grok',
  'cursor',
  'adobe',
  'spotify',
  'youtube-premium',
  'nordvpn',
  'coursera',
];

export default async function HomePage() {
  const products = await allProducts();
  const hubs = await getHubs();
  const hubMap = new Map(hubs.map((hub) => [hub.slug, hub]));

  const counts = new Map<string, number>();
  for (const product of products) {
    counts.set(product.category, (counts.get(product.category) ?? 0) + 1);
  }

  const minByCat = new Map<string, number | null>();
  for (const cat of CATEGORIES) {
    const prices = products
      .filter((product) => product.category === cat.slug && product.price_pkr !== null)
      .map((product) => product.price_pkr as number);
    minByCat.set(cat.slug, prices.length ? Math.min(...prices) : null);
  }

  const popular = popularSlugs
    .map((slug) => hubMap.get(slug))
    .filter((hub): hub is Hub => Boolean(hub));
  const checked = products.map((product) => product.last_updated).sort().at(-1) ?? '';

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
            <p className="eyebrow">Independent digital reseller · Pakistan</p>
            <h1>Premium AI Tools &amp; Subscriptions in Pakistan — Pay in PKR</h1>
            <p className="lead">
              ChatGPT Plus, Canva Pro, CapCut Pro, Netflix, VPNs and 260+ tools. Pay with JazzCash or
              EasyPaisa, get it on WhatsApp — no international card needed.
            </p>
            <div className="hero__cta">
              <a className="btn btn--brand" href="/tools/">
                Browse all tools
              </a>
              <a className="btn btn--ghost" href={waGeneric()} rel="noopener">
                <WaIcon size={18} />
                Chat on WhatsApp
              </a>
            </div>
            <button
              type="button"
              className="hero__search"
              data-search-open
              aria-label="Search all tools"
            >
              <svg
                viewBox="0 0 24 24"
                width="18"
                height="18"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.9"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="6.5" />
                <path d="m16 16 4.5 4.5" />
              </svg>
              <span>Search 266 tools — ChatGPT, Canva, Netflix…</span>
            </button>
          </div>

          <div className="hero__panel">
            <img
              src="/logo-source.webp"
              alt="AI Digital Tools logo"
              width="360"
              height="360"
              loading="eager"
              decoding="async"
            />
            <dl className="hero__stats">
              <div>
                <dt>Plans</dt>
                <dd>{products.length}</dd>
              </div>
              <div>
                <dt>Brands</dt>
                <dd>{hubs.length}</dd>
              </div>
              <div>
                <dt>Categories</dt>
                <dd>{CATEGORIES.length}</dd>
              </div>
            </dl>
            <p className="small muted">
              Prices checked {shortDate(checked)} · {monthYear()}
            </p>
          </div>
        </div>
      </section>

      <section className="section surface" aria-labelledby="categories-heading">
        <div className="wrap">
          <div className="section-head">
            <h2 id="categories-heading">Shop by category</h2>
            <a href="/tools/">All tools A–Z</a>
          </div>
          <div className="grid grid--hubs">
            {CATEGORIES.map((cat) => (
              <a className="cat-tile" href={categoryPath(cat.slug)} key={cat.slug}>
                <span className="cat-tile__name">{cat.label}</span>
                <span className="small muted">{counts.get(cat.slug) ?? 0} plans</span>
                <PriceBlock price={minByCat.get(cat.slug) ?? null} compact />
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="popular-heading">
        <div className="wrap">
          <div className="section-head">
            <h2 id="popular-heading">Most-searched in Pakistan</h2>
            <a href="/tools/">See every brand</a>
          </div>
          <div className="grid grid--hubs">
            {popular.map((hub) => (
              <a className="pop" href={hubPath(hub.slug)} key={hub.slug}>
                <span className="pop__name">{hub.name}</span>
                <span className="small muted">{hub.products.length} plans</span>
                <PriceBlock price={hub.minPrice} compact />
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="section surface" aria-labelledby="how-heading">
        <div className="wrap">
          <h2 id="how-heading">How ordering works</h2>
          <ol className="steps">
            <li>
              <h3>Choose your plan</h3>
              <p>
                Open the brand page, compare durations and warranty, and pick the plan that fits the
                job.
              </p>
            </li>
            <li>
              <h3>Pay in PKR</h3>
              <p>
                Send the order on WhatsApp. We confirm the total, then you pay with{' '}
                {SITE.payments.join(', ')}.
              </p>
            </li>
            <li>
              <h3>Receive on WhatsApp</h3>
              <p>
                Once payment is confirmed, we deliver your account details, key or access
                instructions on WhatsApp.
              </p>
            </li>
          </ol>
        </div>
      </section>

      <section className="section" aria-labelledby="why-heading">
        <div className="wrap why">
          <div>
            <h2 id="why-heading">Why buyers in Pakistan use AI Digital Tools</h2>
            <p className="muted">
              Built around how people actually pay here — not around a foreign checkout page.
            </p>
          </div>
          <ul className="why__list">
            <li>
              <strong>No dollar card.</strong> Every plan is priced and paid in PKR.
            </li>
            <li>
              <strong>Local wallets.</strong> {SITE.payments.join(', ')} — the methods already on
              your phone.
            </li>
            <li>
              <strong>Warranty in writing.</strong> The warranty for each plan is stated on its
              product page.
            </li>
            <li>
              <strong>Human support.</strong> Questions, setup help and replacements are handled on
              WhatsApp.
            </li>
          </ul>
        </div>
      </section>

      <section className="section surface" aria-labelledby="payments-heading">
        <div className="wrap">
          <h2 id="payments-heading">Payment methods we accept</h2>
          <ul className="chip-row">
            {SITE.payments.map((method) => (
              <li className="chip" key={method}>
                {method}
              </li>
            ))}
          </ul>
          <p className="mt-6">
            <a href="/how-to-pay/">See how to pay with each method →</a>
          </p>
        </div>
      </section>

      <div className="wrap">
        <Faq heading="Frequently asked questions" faqs={faqs} id="home-faq" />
      </div>
    </div>
  );
}
