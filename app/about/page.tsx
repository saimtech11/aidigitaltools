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

const path = '/about/';
const url = `${SITE.url}${path}`;
const title = 'About AI Digital Tools Pakistan';
const description =
  'Who runs AI Digital Tools, how orders are delivered, how warranty works, and how to reach us. An independent digital reseller for Pakistan.';
const crumbs = pageCrumbs('About', path);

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

export default function AboutPage() {
  return (
    <PageLayout
      title={title}
      crumbs={crumbs}
      schema={schema}
      lede="A small, WhatsApp-first store for people in Pakistan who need a premium tool without a foreign card."
    >
      <h2>What we do</h2>
      <p>
        AI Digital Tools sells access to AI tools, software and digital subscriptions in Pakistani
        rupees. The catalogue covers chatbots, creative tools, streaming, VPNs, learning platforms,
        developer tools, API credits and travel eSIMs. Every plan is listed with its duration,
        warranty and plan type before you pay.
      </p>

      <h2>How an order works</h2>
      <ol>
        <li>You choose a plan and open the WhatsApp order link on its page.</li>
        <li>We confirm the plan, duration, total in PKR and the payment method.</li>
        <li>You pay with {SITE.payments.join(', ')}.</li>
        <li>We deliver the account details, key or access instructions on WhatsApp.</li>
      </ol>
      <p>
        There is no cart, no account to create and no card stored on this website. The conversation
        happens in one WhatsApp thread so you always have the order details.
      </p>

      <h2>Warranty and support</h2>
      <p>
        Warranty is per plan and is printed on each product page. If a covered problem appears
        inside the warranty window, we fix or replace the access. Setup questions are answered in the
        same WhatsApp chat.
      </p>

      <h2>Independence</h2>
      <p>
        AI Digital Tools is an independent reseller. We are not affiliated with, endorsed by or
        acting as an official representative of the brands in the catalogue. Brand names, logos and
        trademarks belong to their owners.
      </p>

      <h2>Contact</h2>
      <p>
        WhatsApp is the fastest way to reach us:{' '}
        <a href={waGeneric()} rel="noopener">
          {SITE.whatsappDisplay}
        </a>
        . For policies, see the <a href="/warranty-policy/">warranty page</a> and{' '}
        <a href="/how-to-pay/">payment guide</a>.
      </p>
    </PageLayout>
  );
}
