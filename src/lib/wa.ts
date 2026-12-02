import { SITE } from '../config/site';

export type WaOrder = {
  name: string;
  price?: number | null;
  sku?: string;
  url?: string;
};

export function waLink({ name, price, sku, url }: WaOrder): string {
  const lines = ['Assalam o Alaikum! I want to order:', name];
  lines.push(price === null || price === undefined ? "Price: please share today's price" : `Price: Rs. ${new Intl.NumberFormat('en-PK').format(price)}`);
  if (sku) lines.push(`SKU: ${sku}`);
  if (url) lines.push(url);
  return `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function waQuestion(name: string, url?: string): string {
  const text = `Assalam o Alaikum! I have a question about ${name}.${url ? `\n${url}` : ''}`;
  return `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(text)}`;
}

export function waGeneric(message = 'Assalam o Alaikum! I would like help choosing a subscription.'): string {
  return `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(message)}`;
}
