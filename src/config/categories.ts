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
      'ChatGPT, Claude, Gemini, Grok and Kimi, paid in PKR with delivery on WhatsApp.',
  },
  {
    slug: 'ai-video-image',
    label: 'AI Video & Image',
    short: 'AI Video & Image',
    h1: 'AI Video & Image Generators — Pay in PKR',
    title: 'AI Video & Image Generators in Pakistan | AI Digital Tools',
    blurb:
      'Kling, Runway, Dreamina and OpenArt video and image studios, priced in rupees.',
  },
  {
    slug: 'ai-voice-music',
    label: 'AI Voice & Music',
    short: 'AI Voice & Music',
    h1: 'AI Voice, Dubbing & Music Tools in Pakistan',
    title: 'AI Voice & Music Tools in Pakistan | AI Digital Tools',
    blurb:
      'ElevenLabs, Suno and MiniMax voice and music plans for Pakistani creators.',
  },
  {
    slug: 'ai-productivity',
    label: 'AI Productivity',
    short: 'AI Productivity',
    h1: 'AI Productivity Tools — Notion, Gamma, Manus & More',
    title: 'AI Productivity Tools in Pakistan | AI Digital Tools',
    blurb:
      'Notion, Gamma, Manus and Zoom plans that save hours every week.',
  },
  {
    slug: 'ai-api-credits',
    label: 'AI API Credits',
    short: 'AI API Credits',
    h1: 'AI API Credits in PKR — Claude, Grok, DeepSeek & More',
    title: 'AI API Credits in Pakistan | AI Digital Tools',
    blurb:
      'Prepaid Claude, Grok and DeepSeek API credits without a foreign card.',
  },
  {
    slug: 'developer-tools',
    label: 'Developer Tools',
    short: 'Developer Tools',
    h1: 'Developer Tools & AI Code Editors in Pakistan',
    title: 'Developer Tools in Pakistan | AI Digital Tools',
    blurb:
      'Cursor, JetBrains, Replit and proxy credits for developers in Pakistan.',
  },
  {
    slug: 'design-editing',
    label: 'Design & Editing',
    short: 'Design & Editing',
    h1: 'Canva, Adobe, CapCut & Figma Subscriptions in Pakistan',
    title: 'Canva, Adobe & Figma in Pakistan | AI Digital Tools',
    blurb:
      'Canva Pro, Adobe, CapCut and Figma for Pakistani designers and editors.',
  },
  {
    slug: 'streaming-entertainment',
    label: 'Streaming',
    short: 'Streaming',
    h1: 'Netflix, Spotify, YouTube Premium & Streaming in Pakistan',
    title: 'Netflix, Spotify & Streaming in Pakistan | AI Digital Tools',
    blurb:
      'Netflix, Spotify, YouTube Premium and Prime Video with local payment.',
  },
  {
    slug: 'vpn-security',
    label: 'VPN & Security',
    short: 'VPN & Security',
    h1: 'Premium VPN & Antivirus Subscriptions in Pakistan',
    title: 'VPN & Antivirus in Pakistan | AI Digital Tools',
    blurb:
      'ExpressVPN, NordVPN, Surfshark and antivirus keys priced in rupees.',
  },
  {
    slug: 'online-learning',
    label: 'Online Learning',
    short: 'Online Learning',
    h1: 'Coursera, Udemy, Duolingo & Learning Subscriptions',
    title: 'Online Learning Subscriptions in Pakistan | AI Digital Tools',
    blurb:
      'Coursera, Udemy, Duolingo and Skillshare for students and professionals.',
  },
  {
    slug: 'software-cloud',
    label: 'Software & Cloud',
    short: 'Software & Cloud',
    h1: 'Windows, Microsoft 365, iCloud & Software Keys',
    title: 'Windows & Microsoft 365 Keys in Pakistan | AI Digital Tools',
    blurb:
      'Windows, Microsoft 365 and iCloud keys delivered on WhatsApp.',
  },
  {
    slug: 'social-growth',
    label: 'Social Growth',
    short: 'Social Growth',
    h1: 'TikTok, YouTube & WhatsApp Channel Growth Packs',
    title: 'TikTok & YouTube Growth Packs | AI Digital Tools',
    blurb:
      'TikTok, YouTube, WhatsApp and Bigo Live followers, views and boosts.',
  },
  {
    slug: 'esim-travel',
    label: 'eSIM & Travel',
    short: 'eSIM & Travel',
    h1: 'Pakistan Travel eSIMs — Data on Arrival',
    title: 'Pakistan eSIM & Travel Data | AI Digital Tools',
    blurb:
      'Pakistan travel eSIM data plans with the QR code sent on WhatsApp.',
  },
];

export const CATEGORY_BY_SLUG = new Map(CATEGORIES.map((c) => [c.slug, c]));

export function categoryOf(slug: string): Category {
  return CATEGORY_BY_SLUG.get(slug) ?? CATEGORIES[0];
}
