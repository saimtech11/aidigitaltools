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

const path = '/warranty-policy/';
const url = `${SITE.url}${path}`;
const title = 'Warranty & Replacement | AI Digital Tools Pakistan';
const description =
  'How the warranty works on AI Digital Tools purchases: what is covered, what is not, and how to request a fix or replacement on WhatsApp.';
const crumbs = pageCrumbs('Warranty & replacement', path);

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

export default function WarrantyPage() {
  return (
    <PageLayout
      title={title}
      crumbs={crumbs}
      schema={schema}
      lede="Every plan carries the warranty printed on its product page. This page explains how that warranty is handled."
    >
      <h2>The warranty is per plan</h2>
      <p>
        Warranty length differs by product: a 7-day pass may carry a 7-day warranty, while longer
        plans carry the period stated in their spec card. The product page is the source of truth. If
        the warranty is not shown for a plan, ask us on WhatsApp before paying.
      </p>

      <h2>What is covered</h2>
      <ul>
        <li>Access that stops working inside the warranty window through no fault of yours.</li>
        <li>An account, key or invite that does not work when you first try it.</li>
        <li>A plan that does not match what you ordered.</li>
      </ul>
      <p>
        In these cases we fix the access or replace it. Message the same WhatsApp chat with your
        order details and a screenshot of the problem.
      </p>

      <h2>What is not covered</h2>
      <ul>
        <li>Changing the email, password or profile details of an account we provided.</li>
        <li>Using the plan on more devices than the product page allows.</li>
        <li>
          Sharing account credentials with someone else when the plan is for a single user.
        </li>
        <li>
          Damage caused by installing unrelated software, or by the underlying service changing its
          own product.
        </li>
        <li>Problems reported after the warranty window has ended.</li>
      </ul>

      <h2>How to make a claim</h2>
      <ol>
        <li>Open your order chat on WhatsApp.</li>
        <li>
          Send the plan name, your order date and a screenshot or short screen recording of the
          problem.
        </li>
        <li>Keep the account details unchanged while we investigate.</li>
        <li>We will confirm whether it is covered and arrange a fix or replacement.</li>
      </ol>

      <h2>Refunds</h2>
      <p>
        Digital access and licence products cannot be returned once delivered. The remedy for a
        covered problem is a fix or a replacement within the warranty period, not a refund. If we
        cannot restore access, we will discuss the appropriate replacement with you in the same chat.
      </p>

      <h2>Questions about a specific plan</h2>
      <p>
        Ask before you pay. Message us with the plan link and we will confirm the warranty in
        writing.
      </p>
      <p>
        <a
          className="btn"
          href={waGeneric('Assalam o Alaikum! I want to confirm the warranty on a plan.')}
          rel="noopener"
        >
          Ask on WhatsApp
        </a>
      </p>
    </PageLayout>
  );
}
