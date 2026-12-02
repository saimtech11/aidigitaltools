const rawSiteUrl = import.meta.env.SITE_URL || 'https://aidigitaltools.pk';

export const SITE = {
  name: 'AI Digital Tools',
  shortName: 'AI Digital Tools',
  url: rawSiteUrl.replace(/\/+$/, ''),
  tagline: 'Premium AI tools & subscriptions in Pakistan',
  whatsappNumber: '923043140460',
  whatsappDisplay: '+92 304 3140460',
  usdRate: Number(import.meta.env.USD_PKR_RATE || 280) || 280,
  locale: 'en-PK',
  country: 'PK',
  payments: ['JazzCash', 'EasyPaisa', 'SadaPay', 'NayaPay', 'Raast', 'Bank transfer'],
  socialUrls: String(import.meta.env.SOCIAL_URLS || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  ga4: import.meta.env.GA4_ID || '',
  clarity: import.meta.env.CLARITY_ID || '',
  /** Leave empty until the owner confirms a response-time claim. */
  replyNote: '',
  colors: { theme: '#c8102e', background: '#ffffff' },
} as const;

export const OG_HEIGHT = 630;
export const OG_WIDTH = 1200;
