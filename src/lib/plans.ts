import type { Product } from './content';
import { durationDays, isOrderable, productPath } from './catalog';
import { categoryOf } from '../config/categories';
import { durationBucket, type PlanRow } from './plans-shared';

export type { PlanRow } from './plans-shared';
export { DURATION_BUCKETS, durationBucket, type DurationBucket } from './plans-shared';

export function toPlanRow(product: Product): PlanRow {
  const category = categoryOf(product.category);
  const duration = product.spec.Duration ?? '—';
  const days = durationDays(product);
  return {
    id: product.id,
    name: product.name,
    brand: product.brand,
    hubSlug: product.hub_slug,
    category: product.category,
    categoryLabel: category.label,
    price: product.price_pkr,
    duration,
    warranty: product.spec.Warranty ?? '—',
    type: product.spec.Type ?? '—',
    url: productPath(product),
    days,
    bucket: durationBucket(days, duration),
    availability: product.availability,
    orderable: isOrderable(product.availability),
  };
}
