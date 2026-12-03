'use client';

import { useEffect, useMemo, useState } from 'react';
import { DURATION_BUCKETS, type PlanRow } from '@/lib/plans-shared';
import { SITE } from '@/config/site';
import { plural } from '@/lib/format';
import { waGeneric, waLink } from '@/lib/wa';
import PriceBlock from './PriceBlock';
import Icon from './Icon';

type Mode = 'category' | 'price-list';

type PlanExplorerProps = {
  rows: PlanRow[];
  mode: Mode;
  categories?: { slug: string; label: string }[];
};

type SortKey = 'price-asc' | 'price-desc' | 'duration' | 'name';

const SORT_LABELS: Record<SortKey, string> = {
  'price-asc': 'Price: low to high',
  'price-desc': 'Price: high to low',
  duration: 'Duration: longest first',
  name: 'Name: A–Z',
};

const PRICE_BANDS = [
  { value: 'all', label: 'Any price' },
  { value: 'under1000', label: 'Under Rs. 1,000' },
  { value: '1000-3000', label: 'Rs. 1,000 – 3,000' },
  { value: '3000-10000', label: 'Rs. 3,000 – 10,000' },
  { value: '10000plus', label: 'Rs. 10,000+' },
  { value: 'quote', label: 'Quote only' },
] as const;

const BUCKET_HASH: Record<string, string> = {
  Weekly: '1w',
  '1 Month': '1m',
  '3 Months': '3m',
  '6 Months': '6m',
  '12 Months': '12m',
  Lifetime: 'life',
};

const hashToBucket = Object.fromEntries(
  Object.entries(BUCKET_HASH).map(([bucket, hash]) => [hash, bucket]),
);

function comparePrice(a: PlanRow, b: PlanRow): number {
  return (a.price ?? Number.POSITIVE_INFINITY) - (b.price ?? Number.POSITIVE_INFINITY) || a.id - b.id;
}

function sortRows(rows: PlanRow[], sort: SortKey): PlanRow[] {
  return [...rows].sort((a, b) => {
    if (sort === 'price-asc') return comparePrice(a, b);
    if (sort === 'price-desc') {
      return (
        (b.price ?? Number.NEGATIVE_INFINITY) - (a.price ?? Number.NEGATIVE_INFINITY) ||
        a.id - b.id
      );
    }
    if (sort === 'duration') return b.days - a.days || a.name.localeCompare(b.name);
    return a.name.localeCompare(b.name);
  });
}

function inBand(price: number | null, band: string): boolean {
  if (band === 'all') return true;
  if (band === 'quote') return price === null;
  if (price === null) return false;
  if (band === 'under1000') return price < 1000;
  if (band === '1000-3000') return price >= 1000 && price < 3000;
  if (band === '3000-10000') return price >= 3000 && price < 10000;
  if (band === '10000plus') return price >= 10000;
  return true;
}

export default function PlanExplorer({ rows, mode, categories = [] }: PlanExplorerProps) {
  const [query, setQuery] = useState('');
  const [brand, setBrand] = useState('all');
  const [category, setCategory] = useState('all');
  const [duration, setDuration] = useState('all');
  const [band, setBand] = useState('all');
  const [sort, setSort] = useState<SortKey>('price-asc');
  const [compare, setCompare] = useState<number[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    if (mode !== 'price-list') {
      setHydrated(true);
      return;
    }
    const params = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    if (params.get('q')) setQuery(params.get('q') ?? '');
    if (params.get('cat')) setCategory(params.get('cat') ?? 'all');
    if (params.get('dur') && hashToBucket[params.get('dur') as string]) {
      setDuration(hashToBucket[params.get('dur') as string]);
    }
    if (params.get('price')) setBand(params.get('price') ?? 'all');
    const sortValue = params.get('sort');
    if (sortValue && sortValue in SORT_LABELS) {
      setSort(sortValue as SortKey);
    }
    setHydrated(true);
  }, [mode]);

  useEffect(() => {
    if (!hydrated || mode !== 'price-list') return;
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (category !== 'all') params.set('cat', category);
    if (duration !== 'all') params.set('dur', BUCKET_HASH[duration] ?? '');
    if (band !== 'all') params.set('price', band);
    if (sort !== 'price-asc') params.set('sort', sort);
    const next = params.toString();
    const url = `${window.location.pathname}${window.location.search}${next ? `#${next}` : ''}`;
    window.history.replaceState(null, '', url);
  }, [hydrated, mode, query, category, duration, band, sort]);

  const brands = useMemo(() => {
    const map = new Map<string, { slug: string; name: string; count: number }>();
    for (const row of rows) {
      const entry = map.get(row.hubSlug);
      if (entry) entry.count += 1;
      else map.set(row.hubSlug, { slug: row.hubSlug, name: row.brand, count: 1 });
    }
    return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
  }, [rows]);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const result = rows.filter((row) => {
      if (needle) {
        const haystack = `${row.name} ${row.brand} ${row.categoryLabel}`.toLowerCase();
        if (!haystack.includes(needle)) return false;
      }
      if (mode === 'category' && brand !== 'all' && row.hubSlug !== brand) return false;
      if (mode === 'price-list' && category !== 'all' && row.category !== category) return false;
      if (duration !== 'all' && row.bucket !== duration) return false;
      if (mode === 'price-list' && !inBand(row.price, band)) return false;
      return true;
    });

    return sortRows(result, sort);
  }, [rows, query, mode, brand, category, duration, band, sort]);

  const groups = useMemo(() => {
    const map = new Map<string, { name: string; slug: string; items: PlanRow[] }>();
    for (const row of filtered) {
      const entry = map.get(row.hubSlug);
      if (entry) entry.items.push(row);
      else map.set(row.hubSlug, { name: row.brand, slug: row.hubSlug, items: [row] });
    }
    const list = [...map.values()];
    if (sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
    else list.sort((a, b) => comparePrice(a.items[0], b.items[0]) || a.name.localeCompare(b.name));
    for (const group of list) group.items = sortRows(group.items, sort);
    return list;
  }, [filtered, sort]);

  const toggleCompare = (id: number) => {
    setCompare((current) => {
      if (current.includes(id)) return current.filter((value) => value !== id);
      if (current.length >= 3) return current;
      return [...current, id];
    });
  };

  const clearFilters = () => {
    setQuery('');
    setBrand('all');
    setCategory('all');
    setDuration('all');
    setBand('all');
  };

  const hasFilters =
    query.trim() !== '' ||
    brand !== 'all' ||
    category !== 'all' ||
    duration !== 'all' ||
    band !== 'all';

  const compareHref = `/compare/#plans=${compare.join(',')}`;

  const orderCell = (row: PlanRow) => {
    if (!row.orderable) {
      return (
        <a className="order-link" href={row.url}>
          View plan
        </a>
      );
    }
    return (
      <a
        className="order-link"
        href={waLink({ name: row.name, price: row.price, url: `${SITE.url}${row.url}` })}
        rel="noopener noreferrer"
        data-item-id={String(row.id)}
        data-item-name={row.name}
        data-value={row.price ?? ''}
      >
        {row.price === null ? 'Get price' : 'Order on WhatsApp'}
      </a>
    );
  };

  const compareCell = (row: PlanRow) => {
    const checked = compare.includes(row.id);
    const disabled = !checked && compare.length >= 3;
    return (
      <td className="compare-cell">
        <input
          type="checkbox"
          id={`compare-${row.id}`}
          checked={checked}
          disabled={disabled}
          onChange={() => toggleCompare(row.id)}
        />
        <label htmlFor={`compare-${row.id}`}>Compare</label>
      </td>
    );
  };

  const table = (items: PlanRow[], showCategory: boolean) => (
    <div className="table-wrap">
      <table className="price-table plan-table">
        <thead>
          <tr>
            <th scope="col">Plan</th>
            {showCategory && <th scope="col">Category</th>}
            <th scope="col" className="num">
              Price
            </th>
            <th scope="col">Duration</th>
            <th scope="col">Warranty</th>
            <th scope="col">Order</th>
            {mode === 'price-list' && <th scope="col">Compare</th>}
          </tr>
        </thead>
        <tbody>
          {items.map((row) => (
            <tr key={row.id}>
              <th scope="row" className="price-table__plan">
                <a href={row.url}>{row.name}</a>
              </th>
              {showCategory && <td className="cat-cell">{row.categoryLabel}</td>}
              <td className="price-table__price num">
                <PriceBlock price={row.price} compact />
              </td>
              <td className="price-table__duration">{row.duration}</td>
              <td className="price-table__warranty warranty-cell">{row.warranty}</td>
              <td className="price-table__order">{orderCell(row)}</td>
              {mode === 'price-list' && compareCell(row)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="plan-explorer">
      <div className="plan-controls">
        <div className="plan-controls__row">
          <label className="visually-hidden" htmlFor={`plans-search-${mode}`}>
            Search plans
          </label>
          <input
            id={`plans-search-${mode}`}
            type="search"
            placeholder="Search a tool or brand…"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />

          {mode === 'price-list' && (
            <label className="visually-hidden" htmlFor="plans-category">
              Filter by category
            </label>
          )}
          {mode === 'price-list' && (
            <select
              id="plans-category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option value="all">All categories</option>
              {categories.map((item) => (
                <option value={item.slug} key={item.slug}>
                  {item.label}
                </option>
              ))}
            </select>
          )}

          {mode === 'price-list' && (
            <>
              <label className="visually-hidden" htmlFor="plans-price">
                Filter by price
              </label>
              <select
                id="plans-price"
                value={band}
                onChange={(event) => setBand(event.target.value)}
              >
                {PRICE_BANDS.map((item) => (
                  <option value={item.value} key={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </>
          )}

          <label className="visually-hidden" htmlFor={`plans-sort-${mode}`}>
            Sort plans
          </label>
          <select
            id={`plans-sort-${mode}`}
            value={sort}
            onChange={(event) => setSort(event.target.value as SortKey)}
          >
            {Object.entries(SORT_LABELS).map(([value, label]) => (
              <option value={value} key={value}>
                {label}
              </option>
            ))}
          </select>

          <span className="plan-count">
            Showing {filtered.length} of {rows.length}
          </span>
        </div>

        <div className="plan-controls__row">
          {mode === 'category' ? (
            <ul className="chip-set" aria-label="Filter by brand">
              <li>
                <button
                  type="button"
                  className="chip-btn"
                  aria-pressed={brand === 'all'}
                  onClick={() => setBrand('all')}
                >
                  All brands
                </button>
              </li>
              {brands.map((item) => (
                <li key={item.slug}>
                  <button
                    type="button"
                    className="chip-btn"
                    aria-pressed={brand === item.slug}
                    onClick={() => setBrand(item.slug)}
                  >
                    {item.name} ({item.count})
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <ul className="chip-set" aria-label="Filter by duration">
              <li>
                <button
                  type="button"
                  className="chip-btn"
                  aria-pressed={duration === 'all'}
                  onClick={() => setDuration('all')}
                >
                  Any duration
                </button>
              </li>
              {DURATION_BUCKETS.map((item) => (
                <li key={item}>
                  <button
                    type="button"
                    className="chip-btn"
                    aria-pressed={duration === item}
                    onClick={() => setDuration(duration === item ? 'all' : item)}
                  >
                    {item}
                  </button>
                </li>
              ))}
            </ul>
          )}

          {hasFilters && (
            <button type="button" className="chip-btn" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="no-results">
          <p>
            No plans match. <a href={waGeneric()}>Ask us on WhatsApp</a> and we will confirm the
            plan, duration and today&apos;s price.
          </p>
        </div>
      ) : mode === 'category' ? (
        groups.map((group) => {
          const min = group.items.reduce<number | null>((acc, row) => {
            if (row.price === null) return acc;
            return acc === null || row.price < acc ? row.price : acc;
          }, null);
          return (
            <section className="plan-group" key={group.slug} aria-labelledby={`group-${group.slug}`}>
              <div className="plan-group__head">
                <h2 id={`group-${group.slug}`}>
                  <a href={`/${group.slug}/`}>{group.name}</a>
                </h2>
                <span>
                  {group.items.length} {plural(group.items.length, 'plan')}
                  {min === null ? '' : ` · from Rs. ${min.toLocaleString('en-PK')}`}
                </span>
              </div>
              {table(group.items, false)}
            </section>
          );
        })
      ) : (
        table(filtered, true)
      )}

      {mode === 'price-list' && compare.length > 0 && (
        <div className="compare-tray" role="status">
          <span>
            {compare.length} of 3 selected
            {compare.length >= 3 && <span className="muted"> · remove one to add another</span>}
          </span>
          <a href={compareHref}>
            Compare {compare.length} {compare.length === 1 ? 'plan' : 'plans'}
            <Icon name="arrow-right" size={14} />
          </a>
          <button type="button" className="chip-btn" onClick={() => setCompare([])}>
            Clear
          </button>
        </div>
      )}
    </div>
  );
}
