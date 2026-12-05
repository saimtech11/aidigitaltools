import type { Metadata } from 'next';
import { OG_HEIGHT, OG_WIDTH, SITE } from '@/config/site';

type PageMetaOptions = {
  title: string;
  description: string;
  path: string;
  ogImage?: string;
  ogType?: 'website' | 'product' | 'article';
  noindex?: boolean;
  pricePkr?: number | null;
  keywords?: string[];
};

/**
 * Pakistani search style: make sure the title says "in Pakistan" when it
 * fits the 62-char title budget, without dropping the plan's own suffix.
 */
export function pakistaniTitle(title: string): string {
  if (/pakistan/i.test(title)) return title;
  const candidate = title.includes(' | ')
    ? title.replace(' | ', ' in Pakistan | ')
    : `${title} in Pakistan`;
  return candidate.length <= 62 ? candidate : title;
}

/**
 * Pakistani deal style: end the snippet with the local payment + WhatsApp
 * order hook when complete sentences leave room inside 160 chars. Curated
 * descriptions that would have to be cut mid-sentence are left untouched.
 */
export function pakistaniDescription(description: string): string {
  if (/jazzcash/i.test(description)) return description;
  const tail = ' Order in Pakistan via JazzCash/EasyPaisa on WhatsApp.';
  const budget = 160 - tail.length;
  // Protect "Rs." from the sentence splitter.
  const sentences = description.replaceAll('Rs. ', 'Rs\u0000').split(/(?<=[.!?])\s+/);
  let keep = '';
  for (const sentence of sentences) {
    const candidate = keep ? `${keep} ${sentence}` : sentence;
    // Restoring each protected "Rs." adds one character back.
    const restoredLength = candidate.length + candidate.split('Rs\u0000').length - 1;
    if (restoredLength > budget) break;
    keep = candidate;
  }
  if (keep.length < 70) return description;
  return keep.replaceAll('Rs\u0000', 'Rs. ') + tail;
}

export function pageMetadata({
  title,
  description,
  path,
  ogImage = '/og/home.png',
  ogType = 'website',
  noindex = false,
  keywords,
}: PageMetaOptions): Metadata {
  const url = `${SITE.url}${path}`;

  // Next's Metadata API only accepts standard Open Graph types. Product pages
  // emit `og:type=product` directly in the page so the original markup survives.
  const openGraph = {
    siteName: SITE.name,
    locale: 'en_PK',
    title,
    description,
    url,
    images: [{ url: ogImage, width: OG_WIDTH, height: OG_HEIGHT, alt: title }],
    ...(ogType === 'product' ? {} : { type: ogType }),
  } as NonNullable<Metadata['openGraph']>;

  return {
    title,
    description,
    ...(keywords?.length ? { keywords } : {}),
    alternates: { canonical: path },
    robots: noindex
      ? { index: false, follow: true }
      : {
          index: true,
          follow: true,
          googleBot: {
            'max-image-preview': 'large',
            'max-snippet': -1,
          },
        },
    openGraph,
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: [ogImage],
    },
    other: {
      'geo.region': 'PK',
      'geo.placename': 'Pakistan',
    },
  };
}
