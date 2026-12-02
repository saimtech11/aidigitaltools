import type { Metadata } from 'next';
import { SITE } from '@/config/site';
import { pageCrumbs } from '@/lib/crumbs';
import {
  breadcrumbNode,
  organizationNode,
  serialise,
  webPageNode,
  websiteNode,
} from '@/lib/schema';
import { pageMetadata } from '@/lib/metadata';
import PageLayout from '@/components/PageLayout';

const path = '/terms/';
const url = `${SITE.url}${path}`;
const title = 'Terms of Service';
const description =
  'Terms for ordering digital subscriptions from AI Digital Tools: pricing in PKR, WhatsApp ordering, delivery, warranty and acceptable use.';
const crumbs = pageCrumbs('Terms', path);

const schema = serialise([
  organizationNode(),
  websiteNode(),
  webPageNode({ url, name: title, description }),
  breadcrumbNode(crumbs, url),
]);

export const metadata: Metadata = pageMetadata({
  title,
  description,
  path,
  ogImage: '/og/page.png',
});

export default function TermsPage() {
  return (
    <PageLayout
      title={title}
      crumbs={crumbs}
      schema={schema}
      lede="Plain terms for a simple transaction: you order on WhatsApp, pay in PKR, and receive digital access."
    >
      <h2>Orders</h2>
      <p>
        An order is confirmed when we accept it in writing on WhatsApp and you have paid the agreed
        amount. The plan details, duration and price in that chat are the terms of the sale.
      </p>

      <h2>Prices</h2>
      <p>
        Prices are shown in Pakistani rupees and are checked on the date printed on each page. USD
        figures are approximate conversions for reference only; you always pay in PKR. We may update
        prices, and we will confirm the final amount before you pay.
      </p>

      <h2>Delivery</h2>
      <p>
        Delivery is digital, through WhatsApp. After payment is confirmed we send the account
        details, activation key or setup instructions for the plan you ordered.
      </p>

      <h2>Warranty and replacements</h2>
      <p>
        Each plan carries the warranty stated on its product page. Covered problems are fixed or
        replaced inside that window. Changing login details, exceeding device limits or sharing
        access can void the warranty. See the <a href="/warranty-policy/">warranty policy</a> for the
        full list.
      </p>

      <h2>Acceptable use</h2>
      <p>
        You agree to use the access you buy for lawful purposes and within the limits printed on the
        product page. You may not resell, sublicense or publicly share a plan unless the product page
        explicitly allows multiple users.
      </p>

      <h2>Independence and trademarks</h2>
      <p>
        AI Digital Tools is an independent reseller and is not affiliated with, endorsed by or
        sponsored by the brands in the catalogue. Brand names, logos and trademarks are the property
        of their owners and are used only to describe the product being sold.
      </p>

      <h2>Liability</h2>
      <p>
        We are responsible for delivering the access described on the product page and for honouring
        the stated warranty. We are not responsible for outages or policy changes made by the
        underlying software provider, or for losses caused by misuse of an account.
      </p>

      <h2>Contact</h2>
      <p>
        Questions about these terms:{' '}
        <a href={`https://wa.me/${SITE.whatsappNumber}`} rel="noopener">
          {SITE.whatsappDisplay}
        </a>
        .
      </p>
    </PageLayout>
  );
}
