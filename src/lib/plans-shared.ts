/**
 * Shared plan types and duration buckets.
 * Kept free of catalog/content imports so client components can use it safely.
 */

export type PlanRow = {
  id: number;
  name: string;
  brand: string;
  hubSlug: string;
  category: string;
  categoryLabel: string;
  price: number | null;
  duration: string;
  warranty: string;
  type: string;
  url: string;
  days: number;
  bucket: string;
  availability: string;
  orderable: boolean;
};

export const DURATION_BUCKETS = [
  'Weekly',
  '1 Month',
  '3 Months',
  '6 Months',
  '12 Months',
  'Lifetime',
] as const;

export type DurationBucket = (typeof DURATION_BUCKETS)[number];

/** Maps free-text durations onto the six filter chips without touching the copy. */
export function durationBucket(days: number, duration: string): string {
  const text = duration.toLowerCase();
  if (/lifetime|permanent|non-expiring/.test(text)) return 'Lifetime';
  if (days <= 0) return 'Other';
  if (days <= 10) return 'Weekly';
  if (days <= 45) return '1 Month';
  if (days <= 120) return '3 Months';
  if (days <= 220) return '6 Months';
  return '12 Months';
}
