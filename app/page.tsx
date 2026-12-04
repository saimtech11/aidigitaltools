import type { Metadata } from 'next';
import { SITE } from '@/config/site';
import { CATEGORIES } from '@/config/categories';
import {
  allProducts,
  categoryPath,
  getHubs,
  productPath,
  type Hub,
} from '@/lib/catalog';
import { plural, shortDate } from '@/lib/format';
import { categoryIcon } from '@/lib/category-icons';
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
import BrandCard from '@/components/BrandCard';
import Faq from '@/components/Faq';
import Icon from '@/components/Icon';
import Logo from '@/components/Logo';
import PriceBlock from '@/components/PriceBlock';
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
  'spotify',
  'youtube-premium',
  'nordvpn',
  'adobe',
];

const comparisonGroups = [
  {
    title: 'ChatGPT vs Gemini vs Grok',
    category: 'AI Chatbots',
    blurb: 'Compare the three assistants buyers ask for most, plan by plan.',
    slugs: ['chatgpt', 'google-gemini', 'grok'],
  },
  {
    title: 'Canva vs Adobe vs CapCut',
    category: 'Design & Creative',
    blurb: 'Design, edit and export without a dollar card.',
    slugs: ['canva', 'adobe', 'capcut'],
  },
  {
    title: 'Netflix vs Prime Video vs YouTube Premium',
    category: 'Streaming & Entertainment',
    blurb: 'Screens, durations and PKR prices side by side.',
    slugs: ['netflix', 'prime-video', 'youtube-premium'],
  },
  {
    title: 'ExpressVPN vs NordVPN vs Surfshark',
    category: 'VPN & Privacy',
    blurb: 'Speed, device limits and PKR pricing for three popular VPNs.',
    slugs: ['expressvpn', 'nordvpn', 'surfshark'],
  },
];

const guides = [
  {
    title: 'Weekly, monthly or yearly: choosing a plan duration',
    description: 'Match the plan length to the job instead of paying for a year you will not use.',
    href: '/blog/#durations',
    read: '4 min',
    icon: 'clock' as const,
  },
  {
    title: 'Shared, private, key or credit top-up',
    description: 'The four account types on this site, and how to tell which one a plan uses.',
    href: '/blog/#account-types',
    read: '5 min',
    icon: 'key' as const,
  },
  {
    title: 'Paying in PKR without an international card',
    description: 'JazzCash, EasyPaisa, SadaPay, NayaPay and Raast, step by step.',
    href: '/blog/#payment',
    read: '4 min',
    icon: 'card' as const,
  },
];

function representativePlan(hub: Hub) {
  return (
    hub.products.find((product) => product.price_pkr !== null && /1 month/i.test(product.name)) ??
    hub.products.find((product) => product.price_pkr !== null) ??
    hub.products[0]
  );
}

export default async function HomePage() {
  const products = await allProducts();
  const hubs = await getHubs();
  const hubMap = new Map(hubs.map((hub) => [hub.slug, hub]));

  const counts = new Map<string, number>();
  for (const cat of CATEGORIES) {
    const items = products.filter((product) => product.category === cat.slug);
    counts.set(cat.slug, items.length);
  }

  const checked = products.map((product) => product.last_updated).sort().at(-1) ?? '';
  const hubCountByCat = new Map<string, number>();
  for (const hub of hubs) {
    hubCountByCat.set(hub.category, (hubCountByCat.get(hub.category) ?? 0) + 1);
  }

  const popular = popularSlugs
    .map((slug) => hubMap.get(slug))
    .filter((hub): hub is Hub => Boolean(hub))
    .map((hub) => ({ hub, product: representativePlan(hub) }))
    .filter((entry) => Boolean(entry.product));

  const comparisons = comparisonGroups
    .map((group) => {
      const entries = group.slugs
        .map((slug) => hubMap.get(slug))
        .filter((hub): hub is Hub => Boolean(hub))
        .map((hub) => ({ hub, product: representativePlan(hub) }))
        .filter((entry) => Boolean(entry.product));
      const ids = entries.map((entry) => entry.product.id);
      return { ...group, entries, href: `/compare/#plans=${ids.join(',')}`, valid: ids.length > 1 };
    })
    .filter((group) => group.valid);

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

      <section className="home-hero">
        <div className="wrap home-hero__inner">
          <p className="hero__eyebrow">Fixed PKR pricing · WhatsApp delivery</p>
          <h1>Premium AI Tools &amp; Subscriptions in Pakistan, Priced in PKR</h1>
          <p className="home-hero__lead">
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
          <div className="home-hero__cta">
            <a className="btn btn--brand" href="/price-list/">
              Browse Full Price List
              <Icon name="arrow-right" size={17} />
            </a>
            <a className="btn btn--cta" href={waGeneric()} rel="noopener noreferrer">
              <WaIcon size={17} />
              Ask on WhatsApp
            </a>
          </div>
          <ul className="trust-line trust-line--center">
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
      </section>

      <div className="wrap">
        <div className="verified-bar">
          <span className="verified-bar__status">
            <span className="verified-bar__dot" />
            Prices verified &amp; updated: {shortDate(checked)}
          </span>
          <span>
            Independent reseller — not affiliated with or endorsed by the brands listed.
          </span>
        </div>
      </div>

      {CATEGORIES.map((cat) => {
        const catHubs = hubs
          .filter((hub) => hub.category === cat.slug)
          .sort((a, b) => b.products.length - a.products.length || a.name.localeCompare(b.name));
        const visible = catHubs.slice(0, 9);
        const hidden = catHubs.slice(9);
        const catCount = counts.get(cat.slug) ?? 0;
        const brandCount = hubCountByCat.get(cat.slug) ?? 0;

        return (
          <section className="cat-block" key={cat.slug} aria-labelledby={`cat-${cat.slug}`}>
            <div className="wrap">
              <div className="cat-block__head">
                <span className="cat-icon" aria-hidden="true">
                  <Icon name={categoryIcon(cat.slug)} size={20} />
                </span>
                <h2 id={`cat-${cat.slug}`}>{cat.label}</h2>
                <span className="pill">
                  {catCount} {plural(catCount, 'plan')} · {brandCount}{' '}
                  {plural(brandCount, 'brand')}
                </span>
              </div>
              <p className="cat-block__intro">{cat.blurb}</p>

              <div className="cat-grid">
                {visible.map((hub) => (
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

              {hidden.length > 0 && (
                <details className="brand-more">
                  <summary>
                    Show all {catHubs.length} {plural(catHubs.length, 'brand')}
                  </summary>
                  <div className="cat-grid">
                    {hidden.map((hub) => (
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
                </details>
              )}

              <div className="cat-block__actions">
                <a className="view-all view-all--btn" href={categoryPath(cat.slug)}>
                  View all {cat.label}
                  <Icon name="arrow-right" size={15} />
                </a>
              </div>
            </div>
          </section>
        );
      })}

      <section className="section section--soft" aria-labelledby="popular-heading">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="eyebrow">Best sellers</p>
              <h2 id="popular-heading">Popular Subscriptions in Pakistan</h2>
              <p className="section-sub">
                The plans buyers ask for most, with duration, warranty and the PKR price shown
                upfront.
              </p>
            </div>
            <a className="view-all" href="/price-list/">
              Full Price List
              <Icon name="arrow-right" size={15} />
            </a>
          </div>

          <div className="popular-card">
            {popular.map(({ hub, product }) => (
              <a className="popular-row" href={productPath(product)} key={product.id}>
                <Logo slug={hub.slug} name={hub.name} size={28} />
                <span className="popular-row__main">
                  <span className="popular-row__name">{product.name}</span>
                  <span className="badges">
                    {product.spec.Duration && <span className="badge">{product.spec.Duration}</span>}
                    {product.spec.Warranty && (
                      <span className="badge badge--muted">{product.spec.Warranty}</span>
                    )}
                  </span>
                </span>
                <span className="popular-row__price">
                  <PriceBlock price={product.price_pkr} compact />
                </span>
                <span className="btn btn--line btn--sm">View plan</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="compare-heading">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="eyebrow">Side by side</p>
              <h2 id="compare-heading">Popular Tool Comparisons</h2>
              <p className="section-sub">
                Head-to-head price, duration and warranty breakdowns for Pakistan.
              </p>
            </div>
            <a className="view-all" href="/compare/">
              Open comparison tool
              <Icon name="arrow-right" size={15} />
            </a>
          </div>

          <div className="card-grid card-grid--4">
            {comparisons.map((group) => (
              <a className="guide-card" href={group.href} key={group.title}>
                <span className="guide-card__kicker">{group.category}</span>
                <h3>{group.title}</h3>
                <p>{group.blurb}</p>
                <span className="guide-card__link">
                  Compare plans
                  <Icon name="arrow-right" size={15} />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--soft" aria-labelledby="guides-heading">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="eyebrow">Before you buy</p>
              <h2 id="guides-heading">Buying Guides &amp; Price Breakdowns</h2>
              <p className="section-sub">
                Price breakdowns, buying advice and subscription tips for Pakistani buyers.
              </p>
            </div>
            <a className="view-all" href="/blog/">
              All guides
              <Icon name="arrow-right" size={15} />
            </a>
          </div>

          <div className="card-grid card-grid--3">
            {guides.map((guide) => (
              <a className="guide-card" href={guide.href} key={guide.href}>
                <span className="guide-card__kicker">
                  <Icon name={guide.icon} size={15} />
                  Buying guide
                </span>
                <h3>{guide.title}</h3>
                <p>{guide.description}</p>
                <span className="guide-card__link">
                  {guide.read} read
                  <Icon name="arrow-right" size={15} />
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="section" aria-labelledby="how-heading">
        <div className="wrap">
          <div className="section-head">
            <div>
              <p className="eyebrow">Four steps</p>
              <h2 id="how-heading">How Ordering Works in Pakistan</h2>
            </div>
          </div>

          <ol className="steps-grid">
            <li className="step-card">
              <span className="step-card__num">Step 1</span>
              <h3>Choose your plan</h3>
              <p>Open the brand page, compare durations and warranty, and pick the plan that fits the job.</p>
            </li>
            <li className="step-card">
              <span className="step-card__num">Step 2</span>
              <h3>Pay in PKR</h3>
              <p>
                Send the order on WhatsApp. We confirm the total, then you pay with{' '}
                {SITE.payments.join(', ')}.
              </p>
            </li>
            <li className="step-card">
              <span className="step-card__num">Step 3</span>
              <h3>Send the receipt</h3>
              <p>Share the payment screenshot on the same WhatsApp thread so we can verify it.</p>
            </li>
            <li className="step-card">
              <span className="step-card__num">Step 4</span>
              <h3>Receive on WhatsApp</h3>
              <p>
                Once payment is confirmed, we deliver your account details, key or access
                instructions on WhatsApp.
              </p>
            </li>
          </ol>
        </div>
      </section>

      <div className="wrap">
        <Faq heading="Frequently asked questions" faqs={faqs} id="home-faq" />
      </div>
    </div>
  );
}
