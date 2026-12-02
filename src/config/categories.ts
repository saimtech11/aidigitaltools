export type Category = {
  slug: string;
  label: string;
  h1: string;
  title: string;
  blurb: string;
  short: string;
};

export const CATEGORIES: Category[] = [
  {
    slug: 'ai-chat-assistants',
    label: 'AI Chatbots',
    short: 'AI Chatbots',
    h1: 'AI Chatbot Subscriptions in Pakistan — ChatGPT, Gemini, Grok & More',
    title: 'AI Chatbot Subscriptions in Pakistan | AI Digital Tools',
    blurb:
      'ChatGPT, Claude, Gemini, Grok and Kimi plans with local payment. Pick a plan, pay with JazzCash or EasyPaisa, and get your login details on WhatsApp.',
  },
  {
    slug: 'ai-video-image',
    label: 'AI Video & Image',
    short: 'AI Video & Image',
    h1: 'AI Video & Image Generators — Pay in PKR',
    title: 'AI Video & Image Generators in Pakistan | AI Digital Tools',
    blurb:
      'Kling, Runway, Dreamina, OpenArt and other creative AI studios, priced in rupees. No international card is needed for any plan in this category.',
  },
  {
    slug: 'ai-voice-music',
    label: 'AI Voice & Music',
    short: 'AI Voice & Music',
    h1: 'AI Voice, Dubbing & Music Tools in Pakistan',
    title: 'AI Voice & Music Tools in Pakistan | AI Digital Tools',
    blurb:
      'ElevenLabs voice credits, Suno music plans and MiniMax voice packs for creators in Pakistan. Pay in PKR and receive access on WhatsApp.',
  },
  {
    slug: 'ai-productivity',
    label: 'AI Productivity',
    short: 'AI Productivity',
    h1: 'AI Productivity Tools — Notion, Gamma, Manus & More',
    title: 'AI Productivity Tools in Pakistan | AI Digital Tools',
    blurb:
      'Notion, Gamma, Manus, Zoom and writing assistants that save hours every week. Local wallet payments, delivery on WhatsApp, warranty as listed per plan.',
  },
  {
    slug: 'ai-api-credits',
    label: 'AI API Credits',
    short: 'AI API Credits',
    h1: 'AI API Credits in PKR — Claude, Grok, DeepSeek & More',
    title: 'AI API Credits in Pakistan | AI Digital Tools',
    blurb:
      'Prepaid API access for Claude, Grok, DeepSeek and multi-model gateways. Pay in rupees instead of topping up a foreign card, and get keys or access on WhatsApp.',
  },
  {
    slug: 'developer-tools',
    label: 'Developer Tools',
    short: 'Developer Tools',
    h1: 'Developer Tools & AI Code Editors in Pakistan',
    title: 'Developer Tools in Pakistan | AI Digital Tools',
    blurb:
      'Cursor, JetBrains, Replit, GPM Login and proxy credits for developers who bill in rupees. Order on WhatsApp and pay with a local wallet.',
  },
  {
    slug: 'design-editing',
    label: 'Design & Editing',
    short: 'Design & Editing',
    h1: 'Canva, Adobe, CapCut & Figma Subscriptions in Pakistan',
    title: 'Canva, Adobe & Figma in Pakistan | AI Digital Tools',
    blurb:
      'Canva Pro, Adobe Creative Cloud, CapCut Pro, Figma and mobile editors for Pakistani designers and editors. Pick a duration that fits the job, pay in PKR.',
  },
  {
    slug: 'streaming-entertainment',
    label: 'Streaming',
    short: 'Streaming',
    h1: 'Netflix, Spotify, YouTube Premium & Streaming in Pakistan',
    title: 'Netflix, Spotify & Streaming in Pakistan | AI Digital Tools',
    blurb:
      'Netflix, Spotify, YouTube Premium, Prime Video and regional streaming packs with local payment. Choose a plan and get set up over WhatsApp.',
  },
  {
    slug: 'vpn-security',
    label: 'VPN & Security',
    short: 'VPN & Security',
    h1: 'Premium VPN & Antivirus Subscriptions in Pakistan',
    title: 'VPN & Antivirus in Pakistan | AI Digital Tools',
    blurb:
      'ExpressVPN, NordVPN, Surfshark, Proton and antivirus keys for stable, private connections in Pakistan. Short passes and yearly keys, all priced in rupees.',
  },
  {
    slug: 'online-learning',
    label: 'Online Learning',
    short: 'Online Learning',
    h1: 'Coursera, Udemy, Duolingo & Learning Subscriptions',
    title: 'Online Learning Subscriptions in Pakistan | AI Digital Tools',
    blurb:
      'Coursera Plus, Udemy, Duolingo Super, Skillshare and study helpers for students and professionals. Pay in PKR with JazzCash or EasyPaisa.',
  },
  {
    slug: 'software-cloud',
    label: 'Software & Cloud',
    short: 'Software & Cloud',
    h1: 'Windows, Microsoft 365, iCloud & Software Keys',
    title: 'Windows & Microsoft 365 Keys in Pakistan | AI Digital Tools',
    blurb:
      'Windows activation keys, Microsoft 365 and iCloud+ storage for everyday machines and phones. Genuine key delivery or account setup on WhatsApp.',
  },
  {
    slug: 'social-growth',
    label: 'Social Growth',
    short: 'Social Growth',
    h1: 'TikTok, YouTube & WhatsApp Channel Growth Packs',
    title: 'TikTok & YouTube Growth Packs | AI Digital Tools',
    blurb:
      'Followers, views, likes, coins and channel boosts for TikTok, YouTube, WhatsApp and Bigo Live. Link-only delivery, paid in rupees.',
  },
  {
    slug: 'esim-travel',
    label: 'eSIM & Travel',
    short: 'eSIM & Travel',
    h1: 'Pakistan Travel eSIMs — Data on Arrival',
    title: 'Pakistan eSIM & Travel Data | AI Digital Tools',
    blurb:
      'Travel eSIM data plans that activate on arrival in Pakistan. Buy in PKR, receive the QR code on WhatsApp, and connect without a local SIM shop.',
  },
];

export const CATEGORY_BY_SLUG = new Map(CATEGORIES.map((c) => [c.slug, c]));

export function categoryOf(slug: string): Category {
  return CATEGORY_BY_SLUG.get(slug) ?? CATEGORIES[0];
}
