import type { APIRoute } from 'astro';
import { SITE } from '../config/site';
import { allProducts } from '../lib/catalog';
import { formatPKR } from '../lib/format';

export const GET: APIRoute = async () => {
  const products = await allProducts();
  const out: string[] = [];
  out.push(`# ${SITE.name} — full catalogue`);
  out.push('');
  out.push(`Contact: WhatsApp https://wa.me/${SITE.whatsappNumber}`);
  out.push(`Payments: ${SITE.payments.join(', ')}`);
  out.push('');
  out.push(`## Products (${products.length})`);
  out.push('');

  for (const p of products) {
    const url = `${SITE.url}/${p.hub_slug}/${p.slug}/`;
    const price = p.price_pkr === null ? 'Live PKR quote on WhatsApp' : formatPKR(p.price_pkr);
    out.push(`### ${p.name}`);
    out.push(`URL: ${url}`);
    out.push(`Brand: ${p.brand} | SKU: ${p.sku} | Price: ${price}`);
    out.push(
      `Spec: ${Object.entries(p.spec)
        .filter(([k]) => k)
        .map(([k, v]) => `${k}: ${v}`)
        .join(' | ')}`,
    );
    out.push(p.one_line_answer);
    if (p.faqs?.length) {
      for (const faq of p.faqs.slice(0, 3)) {
        out.push(`Q: ${faq.q}`);
        out.push(`A: ${faq.a}`);
      }
    }
    out.push('');
  }

  return new Response(out.join('\n'), { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
