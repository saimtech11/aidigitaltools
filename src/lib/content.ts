import fs from 'node:fs';
import path from 'node:path';
import { z } from 'zod';

const sectionSchema = z
  .object({
    type: z.enum([
      'text',
      'bullets',
      'labeled',
      'fit',
      'timeline',
      'myths',
      'table',
      'glossary',
      'mixed',
    ]),
    heading: z.string().min(1),
    intro: z.string().optional(),
    note: z.string().optional(),
    paragraphs: z.array(z.string()).optional(),
    items: z.array(z.any()).optional(),
    yes: z.array(z.string()).optional(),
    no: z.array(z.string()).optional(),
    head: z.array(z.string()).optional(),
    rows: z.array(z.array(z.string())).optional(),
    blocks: z.array(z.any()).optional(),
  })
  .passthrough();

const productSchema = z.object({
  id: z.number().int().positive(),
  name: z.string().min(3),
  brand: z.string().min(1),
  brand_owner: z.string(),
  group: z.string().min(1),
  category: z.string().min(1),
  hub_name: z.string().min(1),
  hub_slug: z.string().min(1),
  price_pkr: z.number().int().positive().nullable(),
  availability: z.enum(['InStock', 'MadeToOrder', 'PreOrder', 'OutOfStock', 'SoldOut']),
  sku: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  seo_title: z.string().min(10).max(62),
  meta_description: z.string().min(50).max(160),
  h1: z.string().min(5),
  subheadline: z.string().min(10),
  one_line_answer: z.string().min(20),
  spec: z.record(z.string()),
  sections: z.array(sectionSchema).min(1),
  faq_heading: z.string().optional(),
  faqs: z.array(z.object({ q: z.string().min(3), a: z.string().min(1) })).optional(),
  intent_map: z.record(z.array(z.string())),
  entities: z.array(z.string()),
  images: z.array(z.object({ file: z.string(), alt: z.string().min(3) })).min(1),
  share: z.record(z.string()),
  schema_description: z.string().min(10),
  blog_ideas: z.array(z.string()),
  howto: z
    .object({ name: z.string(), steps: z.array(z.object({ name: z.string(), text: z.string() })) })
    .optional(),
  last_updated: z.string().min(8),
});

export type Product = z.infer<typeof productSchema>;
export type Section = z.infer<typeof sectionSchema>;

const productsDir = path.join(process.cwd(), 'data', 'products');

let cache: Product[] | null = null;

/** Reads and validates every product JSON file once per build. */
export function loadProducts(): Product[] {
  if (cache) return cache;

  const files = fs
    .readdirSync(productsDir)
    .filter((file) => file.endsWith('.json'))
    .sort();

  cache = files
    .map((file) => {
      const raw = fs.readFileSync(path.join(productsDir, file), 'utf8');
      return productSchema.parse(JSON.parse(raw)) as Product;
    })
    .sort((a, b) => a.id - b.id);

  return cache;
}
