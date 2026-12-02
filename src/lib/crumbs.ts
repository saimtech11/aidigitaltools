import { SITE } from '../config/site';
import { categoryOf } from '../config/categories';
import type { Product } from '../content.config';
import type { Crumb } from './schema';

export const homeCrumb: Crumb = { name: 'Home', url: `${SITE.url}/` };

export function productCrumbs(product: Product): Crumb[] {
  const category = categoryOf(product.category);
  return [
    homeCrumb,
    { name: category.label, url: `${SITE.url}/category/${category.slug}/` },
    { name: product.hub_name, url: `${SITE.url}/${product.hub_slug}/` },
    { name: product.name, url: `${SITE.url}/${product.hub_slug}/${product.slug}/` },
  ];
}

export function hubCrumbs(hubName: string, hubSlug: string, categorySlug: string): Crumb[] {
  const category = categoryOf(categorySlug);
  return [
    homeCrumb,
    { name: category.label, url: `${SITE.url}/category/${category.slug}/` },
    { name: hubName, url: `${SITE.url}/${hubSlug}/` },
  ];
}

export function categoryCrumbs(categorySlug: string, label: string): Crumb[] {
  return [homeCrumb, { name: label, url: `${SITE.url}/category/${categorySlug}/` }];
}

export function pageCrumbs(name: string, path: string, parents: Crumb[] = []): Crumb[] {
  return [...parents, { name, url: `${SITE.url}${path}` }];
}
