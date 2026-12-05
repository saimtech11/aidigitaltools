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
import { waGeneric } from '@/lib/wa';
import PageLayout from '@/components/PageLayout';

const path = '/contact/';
const url = `${SITE.url}${path}`;
const title = 'Contact AI Digital Tools Pakistan | WhatsApp';
const description =
  'Order AI tools in Pakistan on WhatsApp: plan questions, JazzCash/EasyPaisa payment and warranty support. Phone +92 304 3140460.';
const crumbs = pageCrumbs('Contact', path);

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

export default function ContactPage() {
  return (
    <PageLayout
      title={title}
      crumbs={crumbs}
      schema={schema}
      lede="One channel, one thread, all your order details in one place."
    >
      <h2>WhatsApp</h2>
      <p>
        Message{' '}
        <a href={waGeneric()} rel="noopener">
          {SITE.whatsappDisplay}
        </a>{' '}
        for new orders, plan questions, setup help or warranty claims.
      </p>
      <p>
        <a className="btn" href={waGeneric()} rel="noopener">
          Open WhatsApp
        </a>
      </p>

      <h2>What to include</h2>
      <ul>
        <li>The plan name or the link to the product page.</li>
        <li>Your order date, if you already paid.</li>
        <li>A screenshot of the issue for warranty or setup help.</li>
      </ul>

      <h2>Before you order</h2>
      <p>
        Check the <a href="/how-to-pay/">payment guide</a> and the{' '}
        <a href="/warranty-policy/">warranty policy</a> so you know what is covered. For quote-priced
        plans, ask for today’s price first.
      </p>

      <h2>Email and social</h2>
      <p>
        Orders and support run through WhatsApp. If we publish other contact channels later, they
        will be listed here and in the structured data for this site.
      </p>
    </PageLayout>
  );
}
