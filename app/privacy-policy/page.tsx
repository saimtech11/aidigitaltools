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

const path = '/privacy-policy/';
const url = `${SITE.url}${path}`;
const title = 'Privacy Policy';
const description =
  'How AI Digital Tools handles data: no accounts, no card details on this site, storage for theme preferences, and optional analytics.';
const crumbs = pageCrumbs('Privacy policy', path);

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

export default function PrivacyPage() {
  return (
    <PageLayout
      title={title}
      crumbs={crumbs}
      schema={schema}
      lede="This site is a catalogue; the order conversation happens on WhatsApp. Here is what that means for your data."
    >
      <h2>What this website collects</h2>
      <p>
        There are no user accounts, no checkout forms and no payment fields on this site. We do not
        ask for your card number, wallet PIN or bank credentials anywhere on these pages.
      </p>

      <h2>Local storage</h2>
      <p>
        The site stores two preferences in your browser’s local storage: your theme choice (system,
        light or dark) and your currency display choice (PKR or USD). These stay on your device and
        are not sent to us.
      </p>

      <h2>Analytics</h2>
      <p>
        If analytics is enabled for a deployment, it loads only after you interact with the page or
        after a short idle period. It records page views and WhatsApp button clicks so we can improve
        the catalogue. Analytics identifiers are configured by the site operator and are not used to
        identify you personally on this site.
      </p>

      <h2>WhatsApp</h2>
      <p>
        When you tap an order or contact link, WhatsApp opens with a prefilled message. The message
        includes the plan name, price and page URL. Anything you send after that is handled by
        WhatsApp under its own privacy terms, and by us only to process your order or support
        request.
      </p>

      <h2>Third parties</h2>
      <p>
        The site is served by a hosting provider and may use a privacy-friendly search index that
        runs on the published site. Links to WhatsApp and any connected social profiles are governed
        by those services’ policies.
      </p>

      <h2>Contact</h2>
      <p>
        For a privacy question, message us on WhatsApp at{' '}
        <a href={`https://wa.me/${SITE.whatsappNumber}`} rel="noopener">
          {SITE.whatsappDisplay}
        </a>
        .
      </p>
    </PageLayout>
  );
}
