import type { Metadata } from 'next';
import { SITE } from '@/config/site';
import { pageCrumbs } from '@/lib/crumbs';
import {
  breadcrumbNode,
  faqNode,
  organizationNode,
  serialise,
  webPageNode,
  websiteNode,
} from '@/lib/schema';
import { pageMetadata } from '@/lib/metadata';
import { waGeneric } from '@/lib/wa';
import PageLayout from '@/components/PageLayout';
import Faq from '@/components/Faq';

const path = '/faq/';
const url = `${SITE.url}${path}`;
const title = 'AI Tools FAQ in Pakistan | JazzCash & Warranty';
const description =
  'Answers about ordering, payment in PKR, warranty, delivery on WhatsApp and how AI Digital Tools works in Pakistan.';
const crumbs = pageCrumbs('FAQ', path);

const faqs = [
  {
    q: 'What is AI Digital Tools?',
    a: 'AI Digital Tools is an independent reseller of AI tools, software and digital subscriptions for buyers in Pakistan. You order on WhatsApp, pay in PKR, and receive access digitally.',
  },
  {
    q: 'Is this the official website of the brands you sell?',
    a: 'No. We are not affiliated with or endorsed by any of the brands. Brand names and trademarks belong to their owners, and each product page states the exact plan type you are buying.',
  },
  {
    q: 'Do I need an international card?',
    a: `No. You pay in PKR with ${SITE.payments.join(', ')}. No foreign card is required at any point.`,
  },
  {
    q: 'How do I place an order?',
    a: 'Open the plan you want, tap “Order on WhatsApp”, and send the prefilled message. We confirm the price and share payment details in the chat.',
  },
  {
    q: 'How is the order delivered?',
    a: 'Delivery is digital and happens on WhatsApp. After payment is confirmed, you receive account details, an activation key or setup instructions for your plan.',
  },
  {
    q: 'What warranty do I get?',
    a: 'The warranty is stated on each product page and differs by plan. Covered problems are fixed or replaced within that window; changing account details or exceeding device limits voids it.',
  },
  {
    q: 'Can I change the account email or password?',
    a: 'For prepared or shared accounts, no. Changing login details can lock the account and ends the warranty. Product pages list the rules for each plan type.',
  },
  {
    q: 'Are prices in the table final?',
    a: 'Prices are in PKR and are checked on the date shown on the page. We confirm the final amount in writing on WhatsApp before you pay.',
  },
  {
    q: 'Do you deliver outside Pakistan?',
    a: 'The store is built for buyers in Pakistan and prices are in PKR. If you are ordering from abroad, message us first so we can confirm whether the plan will work for you.',
  },
  {
    q: 'What if a plan is quote-priced?',
    a: 'Some high-value plans show “Live PKR quote on WhatsApp” instead of a fixed price. Send the plan name and we will share today’s price before you commit.',
  },
];

const schema = serialise([
  organizationNode(),
  websiteNode(),
  webPageNode({ url, name: title, description }),
  breadcrumbNode(crumbs, url),
  faqNode(faqs, url),
]);

export const metadata: Metadata = pageMetadata({
  title,
  description,
  path,
  ogImage: '/og/page.png',
});

export default function FaqPage() {
  return (
    <PageLayout
      title={title}
      crumbs={crumbs}
      schema={schema}
      lede="Short, direct answers about ordering, paying and warranty. If your question is not here, message us on WhatsApp."
    >
      <Faq faqs={faqs} heading="Common questions" id="faq-page" />
      <p>
        <a className="btn" href={waGeneric()} rel="noopener">
          Ask a different question
        </a>
      </p>
    </PageLayout>
  );
}
