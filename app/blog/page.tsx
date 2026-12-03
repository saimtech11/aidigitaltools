import type { Metadata } from 'next';
import { SITE } from '@/config/site';
import { CATEGORIES } from '@/config/categories';
import { allProducts, getHubs } from '@/lib/catalog';
import { pageCrumbs } from '@/lib/crumbs';
import {
  breadcrumbNode,
  faqNode,
  organizationNode,
  serialise,
  webPageNode,
  websiteNode,
} from '@/lib/schema';
import { shortDate } from '@/lib/format';
import { pageMetadata } from '@/lib/metadata';
import Breadcrumbs from '@/components/Breadcrumbs';
import Faq from '@/components/Faq';

const path = '/blog/';
const title = 'AI Tools Buying Guides for Pakistan | AI Digital Tools';
const description =
  'Practical guides to buying AI tools and subscriptions in Pakistan: plan durations, account types, warranty, PKR payment, quote-only plans and API credits.';

export const metadata: Metadata = pageMetadata({
  title,
  description,
  path,
  ogImage: '/og/blog.png',
});

const guides = [
  {
    id: 'durations',
    title: 'Weekly, monthly or yearly: choosing a plan duration',
    description: 'Match the plan length to the job instead of paying for a year you will not use.',
    read: '4 min',
  },
  {
    id: 'account-types',
    title: 'Shared, private, key or credit top-up: what you are buying',
    description: 'The four account types on this site, and how to tell which one a plan uses.',
    read: '5 min',
  },
  {
    id: 'warranty',
    title: 'How warranty works on a digital subscription',
    description: 'What is covered, what is not, and what to send on WhatsApp if access stops.',
    read: '3 min',
  },
  {
    id: 'payment',
    title: 'Paying in PKR without an international card',
    description: 'JazzCash, EasyPaisa, SadaPay, NayaPay, Raast and bank transfer, step by step.',
    read: '4 min',
  },
  {
    id: 'quotes',
    title: 'Why some plans show a live quote instead of a price',
    description: 'When a price moves with the dollar or the plan is arranged per order.',
    read: '3 min',
  },
  {
    id: 'api-credits',
    title: 'Sizing an API credit top-up',
    description: 'How Claude, Grok and DeepSeek credit packs are counted, and how to start small.',
    read: '5 min',
  },
  {
    id: 'streaming-vpn',
    title: 'Streaming and VPN plans: what to check before you pay',
    description: 'Devices, regions, duration and renewal — the details that decide the plan.',
    read: '4 min',
  },
  {
    id: 'search-terms',
    title: 'English and Roman Urdu search terms people use',
    description: 'Why “chatgpt sasta” and “netflix price pakistan” both lead to the same plan page.',
    read: '2 min',
  },
];

const faqs = [
  {
    q: 'Are these guides specific to Pakistan?',
    a: `Yes. Every guide is written around how orders actually work here: fixed PKR prices, payment with ${SITE.payments.join(', ')}, and delivery on WhatsApp.`,
  },
  {
    q: 'Can I buy without reading a guide?',
    a: 'Of course. Open the full price list, pick a plan, and tap Order on WhatsApp. The guides are here for the questions that come before that step.',
  },
  {
    q: 'Do the guides recommend one brand over another?',
    a: 'They explain how to compare plans — duration, account type, warranty and cost per month — rather than declaring a single winner. The comparison tool lets you put real plans side by side.',
  },
  {
    q: 'How often are prices updated?',
    a: 'Prices are reviewed before each update, and the date is shown on every price table and on the full price list.',
  },
];

export default async function BlogPage() {
  const products = await allProducts();
  const hubs = await getHubs();
  const crumbs = pageCrumbs('Blog & guides', path);
  const url = `${SITE.url}${path}`;
  const checked = products.map((product) => product.last_updated).sort().at(-1) ?? '';
  const topHubs = [...hubs].sort((a, b) => b.products.length - a.products.length).slice(0, 10);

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
    faqNode(faqs, url),
  ]);

  return (
    <>
      <div className="wrap page">
        <Breadcrumbs items={crumbs} />
        <h1>AI Tools Buying Guides for Pakistan</h1>
        <p className="lede">
          Short, practical guides to the questions that come before an order: how long a plan should
          last, what kind of account you are buying, how warranty works, and how to pay in PKR.
        </p>
        <p className="ledger-note">
          Written for buyers in Pakistan · {guides.length} guides · Prices and policies checked{' '}
          {shortDate(checked)}.
        </p>

        <nav className="blog-list" aria-label="Guide contents">
          {guides.map((guide) => (
            <article className="blog-item" key={guide.id}>
              <a href={`#${guide.id}`}>
                <h2>{guide.title}</h2>
              </a>
              <p className="blog-item__meta">
                {guide.read} read · <a href={`#${guide.id}`}>Jump to guide</a>
              </p>
              <p>{guide.description}</p>
            </article>
          ))}
        </nav>

        <section className="section" id="durations" aria-labelledby="durations-heading">
          <h2 id="durations-heading">Weekly, monthly or yearly: choosing a plan duration</h2>
          <div className="prose">
            <p>
              Most people do not need an AI tool for a full year. They need it for one wedding edit,
              one brand identity, one final-year portfolio or one busy month of client work. Paying
              for twelve months when the job lasts a week is the most common way to overspend on a
              subscription.
            </p>
            <p>
              Start with the job, not the discount. If you are editing a single project, a weekly or
              monthly plan usually costs less than a yearly plan even when the yearly plan looks
              cheaper per month. If you use the tool every day for client work, a three-month or
              yearly plan spreads the cost and avoids repeated renewals.
            </p>
            <p>
              Check the exact wording on the plan page. A “7 days” plan and a “1 week” plan are the
              same length, but a credit-based plan may expire when the credits run out rather than on
              a calendar date. The duration column on the{' '}
              <a href="/price-list/">full price list</a> shows what is written for each plan.
            </p>
          </div>
        </section>

        <section className="section" id="account-types" aria-labelledby="account-types-heading">
          <h2 id="account-types-heading">Shared, private, key or credit top-up: what you are buying</h2>
          <div className="prose">
            <p>
              Every plan on AI Digital Tools states its account type. The four common types behave
              very differently, so compare the type before the price.
            </p>
            <ul>
              <li>
                <strong>Shared account or shared slot.</strong> You use a seat inside an account
                organised by the seller. It is usually the cheapest way to access a premium tool, but
                you should not change the password or account settings.
              </li>
              <li>
                <strong>Private account.</strong> You receive your own login for the duration of the
                plan. This costs more because the seat is not shared with other buyers.
              </li>
              <li>
                <strong>Activation key or licence.</strong> You receive a key to redeem on your own
                account. The key is yours, and the plan page states whether it is for a new or
                existing account.
              </li>
              <li>
                <strong>Credit top-up or API credits.</strong> You receive credits added to an
                account or a key for an API balance. These are measured in tokens, credits or a
                dollar amount rather than days.
              </li>
            </ul>
            <p>
              If a plan description does not make the type clear, ask on WhatsApp before paying. A
              quick question is cheaper than buying the wrong kind of access.
            </p>
          </div>
        </section>

        <section className="section" id="warranty" aria-labelledby="warranty-heading">
          <h2 id="warranty-heading">How warranty works on a digital subscription</h2>
          <div className="prose">
            <p>
              Warranty is stated on each plan, and it differs by product. A short weekly pass may
              carry a shorter warranty than a yearly key. The warranty window is the period in which
              a problem with access is fixed or replaced.
            </p>
            <p>
              If access stops working inside that window, send a WhatsApp message with the plan name,
              your order reference if you have one, and a screenshot of the error. We will check the
              account or key and either restore access or replace it. The full policy is on the{' '}
              <a href="/warranty-policy/">warranty and replacement page</a>.
            </p>
            <p>
              Warranty does not cover changing the account password, sharing a private login, using a
              plan outside the stated device limit, or a subscription you chose to cancel. Those are
              outside the seller&apos;s control.
            </p>
          </div>
        </section>

        <section className="section" id="payment" aria-labelledby="payment-heading">
          <h2 id="payment-heading">Paying in PKR without an international card</h2>
          <div className="prose">
            <p>
              You do not need a dollar card to order. Prices are fixed in PKR, and payment is made
              locally with {SITE.payments.join(', ')}. The order starts on WhatsApp so the total is
              confirmed before any money moves.
            </p>
            <ol>
              <li>Open the plan page and tap Order on WhatsApp.</li>
              <li>Send the prefilled message with the plan name and SKU.</li>
              <li>We reply with the confirmed PKR total and the payment details for your method.</li>
              <li>Send the payment screenshot on the same WhatsApp thread.</li>
              <li>Receive the account details, key or access instructions once payment is confirmed.</li>
            </ol>
            <p>
              The <a href="/how-to-pay/">how to pay page</a> explains each method. Account numbers are
              only shared inside the WhatsApp conversation, not posted publicly on the site.
            </p>
          </div>
        </section>

        <section className="section" id="quotes" aria-labelledby="quotes-heading">
          <h2 id="quotes-heading">Why some plans show a live quote instead of a price</h2>
          <div className="prose">
            <p>
              A few plans are marked as quote-only. That usually means the cost moves with the dollar,
              the plan is arranged per order, or the available duration changes with supply. Showing
              an old price would be worse than showing none.
            </p>
            <p>
              For those plans, the price column says “Quote” and the action says “Get price”. Send the
              message on WhatsApp and you will get today&apos;s PKR figure before you decide. The
              rest of the catalogue — {products.filter((product) => product.price_pkr !== null).length}{' '}
              plans at the last check — carries a fixed price.
            </p>
          </div>
        </section>

        <section className="section" id="api-credits" aria-labelledby="api-credits-heading">
          <h2 id="api-credits-heading">Sizing an API credit top-up</h2>
          <div className="prose">
            <p>
              API plans are sold as credits, tokens or a dollar balance, not as a monthly seat. The
              right size depends on how many requests you send and how long each response is. A
              coding assistant that reads a large file uses far more tokens than a short chat prompt.
            </p>
            <p>
              Start with the smallest pack that covers a week of real use. Measure how quickly it is
              consumed, then move to a larger pack only if the maths supports it. The{' '}
              <a href="/category/ai-api-credits/">API credits category</a> lists the available packs
              with their duration and stated limits.
            </p>
            <p>
              Keep the key private. A leaked API key can consume a balance in minutes, and credit
              plans are generally not refundable once the key has been used.
            </p>
          </div>
        </section>

        <section className="section" id="streaming-vpn" aria-labelledby="streaming-vpn-heading">
          <h2 id="streaming-vpn-heading">Streaming and VPN plans: what to check before you pay</h2>
          <div className="prose">
            <p>
              For streaming, check the number of screens, the video quality and whether the plan is
              for a new account or an upgrade on your own. A cheap mobile-only plan will not work on a
              TV, and a plan tied to a region may need a VPN to use abroad.
            </p>
            <p>
              For VPNs, check the device count and the protocol support. A three-day pass is useful
              for a trip or a single blocked upload; a monthly or yearly key makes more sense for
              daily use. The <a href="/category/vpn-security/">VPN and security category</a> lists
              both passes and longer keys.
            </p>
            <p>
              Read the warranty line on the plan as well. Short passes often have a short warranty
              window, while longer keys usually carry a longer one.
            </p>
          </div>
        </section>

        <section className="section" id="search-terms" aria-labelledby="search-terms-heading">
          <h2 id="search-terms-heading">English and Roman Urdu search terms people use</h2>
          <div className="prose">
            <p>
              Buyers search in a mix of English and Roman Urdu: “chatgpt sasta”, “canva pro price in
              pakistan”, “netflix subscription kaise le”, “vpn qeemat”. The search palette and the
              page copy use both forms so the same plan is easy to find.
            </p>
            <p>
              If you are unsure of the exact plan name, search the brand — for example “ChatGPT” or
              “NordVPN” — and open the brand page. Every brand page lists all its plans with prices,
              durations and warranty in one table.
            </p>
          </div>
        </section>

        <section className="section" aria-labelledby="guides-next">
          <h2 id="guides-next">Where to go next</h2>
          <ul className="related-list">
            <li>
              <a href="/price-list/">Full price list</a>
            </li>
            <li>
              <a href="/compare/">Compare plans</a>
            </li>
            <li>
              <a href="/how-to-pay/">How to pay</a>
            </li>
            <li>
              <a href="/warranty-policy/">Warranty policy</a>
            </li>
            {topHubs.slice(0, 5).map((hub) => (
              <li key={hub.slug}>
                <a href={`/${hub.slug}/`}>{hub.name} prices</a>
              </li>
            ))}
          </ul>

          <h3 className="mt-6">Browse by category</h3>
          <ul className="related-list">
            {CATEGORIES.map((category) => (
              <li key={category.slug}>
                <a href={`/category/${category.slug}/`}>{category.label}</a>
              </li>
            ))}
          </ul>
        </section>

        <Faq heading="Guide questions" faqs={faqs} id="blog-faq" />
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: schema }} />
    </>
  );
}
