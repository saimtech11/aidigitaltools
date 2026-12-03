import { SITE } from '../config/site';

const pkrFormatter = new Intl.NumberFormat('en-PK', {
  maximumFractionDigits: 0,
});

export function formatPKR(value: number): string {
  return `Rs. ${pkrFormatter.format(value)}`;
}

export function usdValue(value: number): string {
  return (value / SITE.usdRate).toFixed(2);
}

export function formatUSD(value: number): string {
  return `≈ $${usdValue(value)}`;
}

export function priceText(value: number | null): string {
  return value === null ? "please share today's price" : formatPKR(value);
}

export function shortDate(iso: string): string {
  const date = new Date(iso + 'T00:00:00Z');
  return date.toLocaleDateString('en-PK', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' });
}

export function monthYear(date = new Date()): string {
  return date.toLocaleDateString('en-PK', { month: 'long', year: 'numeric', timeZone: 'UTC' });
}

export function buildDateISO(daysFromNow = 0): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + daysFromNow);
  return d.toISOString().slice(0, 10);
}

/** Ensures the string fits a SERP title without cutting a word. */
export function fitTitle(candidates: string[], max = 62): string {
  for (const candidate of candidates) {
    if (candidate.length <= max) return candidate;
  }
  const last = candidates[candidates.length - 1];
  if (last.length <= max) return last;
  const cut = last.slice(0, max - 1);
  const space = cut.lastIndexOf(' ');
  return (space > max * 0.6 ? cut.slice(0, space) : cut).trim() + '…';
}

/** Picks the singular or plural word for a count, without repeating the number. */
export function plural(count: number, singular: string, pluralForm = `${singular}s`): string {
  return count === 1 ? singular : pluralForm;
}

export function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max - 1);
  const space = cut.lastIndexOf(' ');
  return (space > max * 0.6 ? cut.slice(0, space) : cut).trim() + '…';
}
