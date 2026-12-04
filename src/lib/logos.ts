import manifest from '@/data/logos.json';

export type LogoEntry = { webp: string; png: string; small: string };

const LOGOS = manifest as Record<string, LogoEntry>;

/** Our own monograms for hubs that have no brand tile in the supplied sheet. */
const MONOGRAMS: Record<string, string> = {
  'whatsapp-channel-followers': 'WC',
  'multi-model-api-gateway': 'MM',
};

export function logoFor(slug: string): LogoEntry | null {
  return LOGOS[slug] ?? null;
}

export function hasLogo(slug: string): boolean {
  return Boolean(LOGOS[slug]);
}

export function monogramFor(slug: string, name = ''): string {
  const known = MONOGRAMS[slug];
  if (known) return known;

  const words = name
    .replace(/[^A-Za-z0-9 ]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
  if (!words.length) return slug.slice(0, 2).toUpperCase();
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}
