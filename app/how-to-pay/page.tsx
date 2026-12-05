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

const path = '/how-to-pay/';
const url = `${SITE.url}${path}`;
const title = 'How to Pay in Pakistan | JazzCash & EasyPaisa';
const description =
  'Pay for AI tools and subscriptions in Pakistan with JazzCash, EasyPaisa, SadaPay, NayaPay, Raast or bank transfer. Step-by-step instructions.';
const crumbs = pageCrumbs('How to pay', path);

const faqs = [
  {
    q: 'Do I need a credit or debit card to order?',
    a: 'No. You pay in PKR through a local wallet or bank transfer. No international card is needed for any plan on this site.',
  },
  {
    q: 'How do I send the payment?',
    a: 'Order on WhatsApp first. We confirm the plan and total, then share the account details for the method you choose. Send the payment and share the receipt in the same chat.',
  },
  {
    q: 'Are the prices on the site final?',
    a: 'Listed prices are in PKR and are checked on the date shown on each product page. We confirm the final amount on WhatsApp before you pay.',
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

export default function HowToPayPage() {
  return (
    <PageLayout
      title={title}
      crumbs={crumbs}
      schema={schema}
      lede="Every plan is priced in PKR. Here is how each payment method works, and what to send us after paying."
    >
      <h2>Before you pay</h2>
      <p>
        Send the order on WhatsApp first. We confirm the exact plan, the duration and the total in
        PKR, and only then share the payment details. Never send money to a number that did not come
        from this site or the official WhatsApp chat.
      </p>
      <p>
        <a className="btn" href={waGeneric()} rel="noopener">
          Start an order on WhatsApp
        </a>
      </p>

      <h2>JazzCash</h2>
      <ol>
        <li>Open the JazzCash app and choose “Send Money” or “Mobile Account”.</li>
        <li>Use the account details we send you on WhatsApp after confirming the order.</li>
        <li>Enter the exact PKR amount and confirm with your PIN.</li>
        <li>Share the transaction receipt screenshot in the WhatsApp chat.</li>
      </ol>

      <h2>EasyPaisa</h2>
      <ol>
        <li>Open the EasyPaisa app and select “Send Money”.</li>
        <li>Enter the account details shared in your order chat.</li>
        <li>Confirm the amount in PKR and complete the transfer.</li>
        <li>Send us the receipt so we can match it to your order.</li>
      </ol>

      <h2>SadaPay and NayaPay</h2>
      <p>
        If you use SadaPay or NayaPay, send the transfer to the details provided in your order chat
        and share the receipt. Both work the same way as a local wallet transfer: we match the
        payment to your order and confirm on WhatsApp.
      </p>

      <h2>Raast and bank transfer</h2>
      <p>
        Raast is the quickest bank-to-bank option. Use the Raast ID or the bank account details we
        share in the chat, then send the receipt. For a standard bank transfer, use the same account
        details and include your order number in the reference field if your bank allows it.
      </p>

      <h2>What happens after payment</h2>
      <p>
        Once we confirm the payment, delivery is handled on WhatsApp: account details, an activation
        key, or setup instructions for the plan you ordered. Keep the chat open until you have signed
        in successfully.
      </p>

      <h2>Payment questions</h2>
      <ul>
        <li>
          <strong>Is the amount in dollars?</strong> No. You pay the PKR figure shown on the product
          page. USD figures are approximate.
        </li>
        <li>
          <strong>Can I pay in instalments?</strong> Each plan is paid once, in full, at the price
          shown.
        </li>
        <li>
          <strong>Do you accept cash by courier?</strong> No. Orders are paid digitally through the
          methods listed above.
        </li>
      </ul>
    </PageLayout>
  );
}
