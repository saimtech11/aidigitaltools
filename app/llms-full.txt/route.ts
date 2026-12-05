import { SITE } from '@/config/site';
import { allProducts } from '@/lib/catalog';
import { formatPKR } from '@/lib/format';

export const dynamic = 'force-static';

export async function GET() {
  const products = await allProducts();
  const out: string[] = [];
  out.push(`# ${SITE.name} — full catalogue`);
  out.push('');
  out.push(`Site: ${SITE.url}`);
  out.push(`Contact: WhatsApp https://wa.me/${SITE.whatsappNumber}`);
  out.push(`Payments: ${SITE.payments.join(', ')}`);
  out.push('');
  out.push(`## Products (${products.length})`);
  out.push('');

  for (const product of products) {
    const url = `${SITE.url}/${product.hub_slug}/${product.slug}/`;
    const price =
      product.price_pkr === null ? 'Live PKR quote on WhatsApp' : formatPKR(product.price_pkr);
    out.push(`### ${product.name}`);
    out.push(`URL: ${url}`);
    out.push(`Brand: ${product.brand} | SKU: ${product.sku} | Price: ${price}`);
    out.push(
      `Spec: ${Object.entries(product.spec)
        .filter(([key]) => key)
        .map(([key, value]) => `${key}: ${value}`)
        .join(' | ')}`,
    );
    out.push(product.one_line_answer);
    if (product.faqs?.length) {
      for (const faq of product.faqs.slice(0, 3)) {
        out.push(`Q: ${faq.q}`);
        out.push(`A: ${faq.a}`);
      }
    }
    out.push('');
  }

  out.push(`Sitemap: ${SITE.url}/sitemap-index.xml`);
  out.push(`Summary index: ${SITE.url}/llms.txt`);
  out.push('');

  return new Response(out.join('\n'), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
}
