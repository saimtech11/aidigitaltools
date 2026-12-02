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
};

export function pageMetadata({
  title,
  description,
  path,
  ogImage = '/og/home.png',
  ogType = 'website',
  noindex = false,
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
    },
  };
}
