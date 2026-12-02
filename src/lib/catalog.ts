import { getCollection } from 'astro:content';
import type { Product } from '../content.config';

export type CatalogProduct = Product;

export type Hub = {
  slug: string;
  name: string;
  category: string;
  products: CatalogProduct[];
  minPrice: number | null;
  maxPrice: number | null;
  pricedCount: number;
};

const byId = (a: CatalogProduct, b: CatalogProduct) => a.id - b.id;

let productsPromise: Promise<CatalogProduct[]> | null = null;

export function allProducts(): Promise<CatalogProduct[]> {
  if (!productsPromise) {
    productsPromise = getCollection('products').then((entries) =>
      entries.map((entry) => entry.data as CatalogProduct).sort(byId),
    );
  }
  return productsPromise;
}

export function productPath(p: CatalogProduct): string {
  return `/${p.hub_slug}/${p.slug}/`;
}

export function hubPath(hubSlug: string): string {
  return `/${hubSlug}/`;
}

export function categoryPath(categorySlug: string): string {
  return `/category/${categorySlug}/`;
}

export function minPriceOf(products: CatalogProduct[]): number | null {
  const prices = products.map((p) => p.price_pkr).filter((v): v is number => typeof v === 'number');
  return prices.length ? Math.min(...prices) : null;
}

export function maxPriceOf(products: CatalogProduct[]): number | null {
  const prices = products.map((p) => p.price_pkr).filter((v): v is number => typeof v === 'number');
  return prices.length ? Math.max(...prices) : null;
}

export async function getHubs(): Promise<Hub[]> {
  const products = await allProducts();
  const map = new Map<string, Hub>();
  for (const p of products) {
    let hub = map.get(p.hub_slug);
    if (!hub) {
      hub = {
        slug: p.hub_slug,
        name: p.hub_name,
        category: p.category,
        products: [],
        minPrice: null,
        maxPrice: null,
        pricedCount: 0,
      };
      map.set(p.hub_slug, hub);
    }
    hub.products.push(p);
  }
  for (const hub of map.values()) {
    hub.minPrice = minPriceOf(hub.products);
    hub.maxPrice = maxPriceOf(hub.products);
    hub.pricedCount = hub.products.filter((p) => p.price_pkr !== null).length;
    hub.products.sort((a, b) => (a.price_pkr ?? Infinity) - (b.price_pkr ?? Infinity) || a.id - b.id);
  }
  const hubs = [...map.values()];
  if (hubs.length !== map.size) throw new Error('Duplicate hub slug detected');
  return hubs.sort((a, b) => a.name.localeCompare(b.name));
}

export async function getHub(slug: string): Promise<Hub | undefined> {
  return (await getHubs()).find((h) => h.slug === slug);
}

export async function getCategoriesWithProducts() {
  const products = await allProducts();
  const hubs = await getHubs();
  return [...new Set(products.map((p) => p.category))].map((slug) => ({
    slug,
    products: products.filter((p) => p.category === slug),
    hubs: hubs.filter((h) => h.category === slug),
  }));
}

export async function getProductBySlug(hub: string, slug: string): Promise<CatalogProduct | undefined> {
  const products = await allProducts();
  return products.find((p) => p.hub_slug === hub && p.slug === slug);
}

export async function otherPlans(product: CatalogProduct, limit = 3): Promise<CatalogProduct[]> {
  const products = await allProducts();
  return products
    .filter((p) => p.hub_slug === product.hub_slug && p.id !== product.id)
    .sort((a, b) => (a.price_pkr ?? Infinity) - (b.price_pkr ?? Infinity) || a.id - b.id)
    .slice(0, limit);
}

export async function relatedProducts(product: CatalogProduct, limit = 4): Promise<CatalogProduct[]> {
  const products = await allProducts();
  return products
    .filter((p) => p.category === product.category && p.hub_slug !== product.hub_slug)
    .sort((a, b) => a.id - b.id)
    .slice(0, limit);
}

/** Approximate plan length in days, parsed from the spec copy (copy is never rewritten). */
export function durationDays(product: CatalogProduct): number {
  const text = `${product.spec.Duration ?? ''} ${product.name}`.toLowerCase();
  const m = text.match(/(\d+(?:\.\d+)?)\s*(day|days|week|weeks|month|months|year|years|hour|hours)/);
  if (!m) return 0;
  const n = Number(m[1]);
  const unit = m[2];
  const factor = unit.startsWith('hour') ? 1 / 24 : unit.startsWith('day') ? 1 : unit.startsWith('week') ? 7 : unit.startsWith('month') ? 30 : 365;
  return Math.round(n * factor);
}

export async function longestPlan(product: CatalogProduct): Promise<CatalogProduct> {
  const products = await allProducts();
  return products
    .filter((p) => p.hub_slug === product.hub_slug)
    .sort((a, b) => durationDays(b) - durationDays(a) || b.id - a.id)[0];
}

export async function cheapestPlan(product: CatalogProduct): Promise<CatalogProduct> {
  const products = await allProducts();
  return products
    .filter((p) => p.hub_slug === product.hub_slug && p.price_pkr !== null)
    .sort((a, b) => (a.price_pkr as number) - (b.price_pkr as number))[0];
}

export function availabilityLabel(value: string): string {
  switch (value) {
    case 'InStock':
      return 'Ready to deliver';
    case 'PreOrder':
      return 'Pre-order';
    case 'OutOfStock':
    case 'SoldOut':
      return 'Currently unavailable';
    default:
      return 'Made to order';
  }
}
