import type { APIRoute } from 'astro';
import { SITE } from '../config/site';
import { CATEGORIES } from '../config/categories';
import { allProducts, getHubs, categoryPath, hubPath } from '../lib/catalog';
import { formatPKR } from '../lib/format';

export const GET: APIRoute = async () => {
  const hubs = await getHubs();
  const products = await allProducts();

  const lines: string[] = [];
  lines.push(`# ${SITE.name}`);
  lines.push('');
  lines.push(
    '> Independent reseller of AI tools, software and digital subscriptions in Pakistan. Prices in PKR. Orders and delivery on WhatsApp.',
  );
  lines.push('');
  lines.push(`Contact: WhatsApp ${SITE.whatsappDisplay} (https://wa.me/${SITE.whatsappNumber})`);
  lines.push(`Payment methods: ${SITE.payments.join(', ')}`);
  lines.push(`Catalogue: ${products.length} plans, ${hubs.length} brands, ${CATEGORIES.length} categories.`);
  lines.push('');
  lines.push('## Categories');
  for (const cat of CATEGORIES) {
    const items = products.filter((p) => p.category === cat.slug);
    const prices = items.map((p) => p.price_pkr).filter((v): v is number => v !== null);
    const from = prices.length ? ` from ${formatPKR(Math.min(...prices))}` : '';
    lines.push(`- [${cat.label}](${SITE.url}${categoryPath(cat.slug)}): ${items.length} plans${from}. ${cat.blurb.split('. ')[0]}.`);
  }
  lines.push('');
  lines.push('## Brands');
  for (const hub of hubs) {
    const from = hub.minPrice === null ? 'live PKR quote' : `plans from ${formatPKR(hub.minPrice)}`;
    lines.push(`- [${hub.name} price in Pakistan](${SITE.url}${hubPath(hub.slug)}): ${from}; ${hub.products.length} plans.`);
  }
  lines.push('');
  lines.push('## Pages');
  lines.push(`- [All tools A–Z](${SITE.url}/tools/)`);
  lines.push(`- [How to pay](${SITE.url}/how-to-pay/)`);
  lines.push(`- [Warranty & replacement](${SITE.url}/warranty-policy/)`);
  lines.push(`- [FAQ](${SITE.url}/faq/)`);
  lines.push(`- [About](${SITE.url}/about/)`);
  lines.push(`- [Contact](${SITE.url}/contact/)`);
  lines.push('');
  lines.push(`Sitemap: ${SITE.url}/sitemap-index.xml`);
  lines.push('');

  return new Response(lines.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
