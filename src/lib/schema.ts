import { SITE } from '../config/site';
import { categoryOf } from '../config/categories';
import type { Product } from '../content.config';
import { buildDateISO, formatPKR } from './format';
import { productPath } from './catalog';

export type Crumb = { name: string; url: string };

const ORG_ID = `${SITE.url}/#organization`;
const SITE_ID = `${SITE.url}/#website`;
export const PRICE_VALID_UNTIL = buildDateISO(30);

/** Strips the lightweight markdown used in on-page copy for plain-text schema fields. */
const plain = (text: string): string =>
  text
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*\n]+)\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/[ \t]*\n[ \t]*/g, ' ')
    .trim();

export function organizationNode() {
  return {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: SITE.name,
    url: `${SITE.url}/`,
    description:
      'AI Digital Tools is an independent reseller of AI tools, software and digital subscriptions in Pakistan, with payment by JazzCash, EasyPaisa, SadaPay, NayaPay and Raast.',
    logo: {
      '@type': 'ImageObject',
      url: `${SITE.url}/icon-512.png`,
      width: 512,
      height: 512,
    },
    contactPoint: {
      '@type': 'ContactPoint',
      telephone: '+92-304-3140460',
      contactType: 'sales',
      areaServed: 'PK',
      availableLanguage: ['en', 'ur'],
    },
    ...(SITE.socialUrls.length ? { sameAs: SITE.socialUrls } : {}),
  };
}

export function websiteNode() {
  return {
    '@type': 'WebSite',
    '@id': SITE_ID,
    name: SITE.name,
    url: `${SITE.url}/`,
    inLanguage: 'en-PK',
    publisher: { '@id': ORG_ID },
  };
}

export function webPageNode(opts: {
  url: string;
  name: string;
  description: string;
  dateModified?: string;
  speakable?: string[];
  primaryImage?: string;
}) {
  return {
    '@type': 'WebPage',
    '@id': `${opts.url}#webpage`,
    url: opts.url,
    name: opts.name,
    description: opts.description,
    inLanguage: 'en-PK',
    isPartOf: { '@id': SITE_ID },
    ...(opts.dateModified ? { dateModified: opts.dateModified } : {}),
    ...(opts.primaryImage ? { primaryImageOfPage: { '@type': 'ImageObject', url: opts.primaryImage } } : {}),
    ...(opts.speakable
      ? {
          speakable: {
            '@type': 'SpeakableSpecification',
            cssSelector: opts.speakable,
          },
        }
      : {}),
  };
}

export function breadcrumbNode(crumbs: Crumb[], url: string) {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${url}#breadcrumb`,
    itemListElement: crumbs.map((c, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: c.name,
      item: c.url,
    })),
  };
}

const paymentNote = SITE.payments.join(', ');

export function productNode(p: Product, url: string) {
  if (p.price_pkr === null) {
    return {
      '@type': 'Service',
      '@id': `${url}#service`,
      name: p.name,
      description: p.schema_description,
      serviceType: 'Digital subscription and software access',
      provider: { '@id': ORG_ID },
      areaServed: { '@type': 'Country', name: 'Pakistan' },
      availableChannel: {
        '@type': 'ServiceChannel',
        serviceUrl: url,
        servicePhone: { '@type': 'ContactPoint', telephone: '+92-304-3140460' },
      },
      brand: { '@type': 'Brand', name: p.brand },
      image: `${SITE.url}/images/${p.images[0].file}`,
    };
  }

  return {
    '@type': 'Product',
    '@id': `${url}#product`,
    name: p.name,
    description: p.schema_description,
    image: [`${SITE.url}/images/${p.images[0].file}`],
    sku: p.sku,
    category: categoryOf(p.category).label,
    brand: { '@type': 'Brand', name: p.brand },
    ...(p.entities.length
      ? { about: p.entities.map((name) => ({ '@type': 'Thing', name })) }
      : {}),
    offers: {
      '@type': 'Offer',
      url,
      priceCurrency: 'PKR',
      price: String(p.price_pkr),
      priceValidUntil: PRICE_VALID_UNTIL,
      availability: `https://schema.org/${p.availability}`,
      itemCondition: 'https://schema.org/NewCondition',
      areaServed: { '@type': 'Country', name: 'Pakistan' },
      seller: { '@id': ORG_ID },
      hasMerchantReturnPolicy: {
        '@type': 'MerchantReturnPolicy',
        applicableCountry: 'PK',
        returnPolicyCategory: 'https://schema.org/MerchantReturnNotPermitted',
        merchantReturnLink: `${SITE.url}/warranty-policy/`,
        description:
          'Digital access and licence products are non-returnable. Replacement is covered by the warranty stated on the product page.',
      },
      shippingDetails: {
        '@type': 'OfferShippingDetails',
        shippingRate: { '@type': 'MonetaryAmount', value: '0', currency: 'PKR' },
        shippingDestination: { '@type': 'DefinedRegion', addressCountry: 'PK' },
        deliveryTime: {
          '@type': 'ShippingDeliveryTime',
          handlingTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 1, unitCode: 'DAY' },
          transitTime: { '@type': 'QuantitativeValue', minValue: 0, maxValue: 1, unitCode: 'DAY' },
        },
      },
    },
  };
}

export function faqNode(faqs: { q: string; a: string }[] | undefined, url: string, extra: object = {}) {
  if (!faqs?.length) return null;
  return {
    '@type': 'FAQPage',
    '@id': `${url}#faq`,
    inLanguage: 'en-PK',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: plain(f.q),
      acceptedAnswer: { '@type': 'Answer', text: plain(f.a) },
    })),
    ...extra,
  };
}

export function howToNode(howto: { name: string; steps: { name: string; text: string }[] } | undefined, url: string, price: number | null) {
  if (!howto?.steps.length) return null;
  return {
    '@type': 'HowTo',
    '@id': `${url}#howto`,
    name: howto.name,
    step: howto.steps.map((s, i) => ({
      '@type': 'HowToStep',
      position: i + 1,
      name: s.name,
      text: s.text,
      url: `${url}#step-${i + 1}`,
    })),
    ...(price !== null
      ? { estimatedCost: { '@type': 'MonetaryAmount', currency: 'PKR', value: String(price) } }
      : {}),
  };
}

export function itemListNode(items: { name: string; url: string }[], url: string) {
  return {
    '@type': 'ItemList',
    '@id': `${url}#itemlist`,
    numberOfItems: items.length,
    itemListElement: items.map((item, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: item.name,
      url: item.url,
    })),
  };
}

export function collectionPageNode(opts: {
  url: string;
  name: string;
  description: string;
  dateModified: string;
  items: { name: string; url: string }[];
}) {
  return {
    '@type': 'CollectionPage',
    '@id': `${opts.url}#collection`,
    url: opts.url,
    name: opts.name,
    description: opts.description,
    inLanguage: 'en-PK',
    isPartOf: { '@id': SITE_ID },
    dateModified: opts.dateModified,
    mainEntity: itemListNode(opts.items, opts.url),
  };
}

export function productGraph(p: Product, url: string, crumbs: Crumb[]) {
  return [
    organizationNode(),
    websiteNode(),
    webPageNode({
      url,
      name: p.seo_title,
      description: p.meta_description,
      dateModified: p.last_updated,
      speakable: ['.one-line-answer', '.spec-card'],
      primaryImage: `${SITE.url}/images/${p.images[0].file}`,
    }),
    productNode(p, url),
    breadcrumbNode(crumbs, url),
    faqNode(p.faqs, url),
    howToNode(p.howto, url, p.price_pkr),
  ].filter(Boolean);
}

export function serialise(nodes: unknown[]): string {
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes.filter(Boolean) }).replace(/</g, '\\u003c');
}

export function priceSummary(p: Product): string {
  return p.price_pkr === null ? 'a live PKR quote' : formatPKR(p.price_pkr);
}

export { paymentNote, ORG_ID, SITE_ID };
export { productPath };
