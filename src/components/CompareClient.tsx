'use client';

import { useEffect, useMemo, useState } from 'react';
import { SITE } from '@/config/site';
import { formatPKR, plural, usdValue } from '@/lib/format';
import type { PlanRow } from '@/lib/plans-shared';
import { waLink } from '@/lib/wa';
import PriceBlock from './PriceBlock';
import WaIcon from './WaIcon';

type CompareClientProps = {
  rows: PlanRow[];
};

function monthly(row: PlanRow): number | null {
  if (row.price === null || row.days <= 0) return null;
  return (row.price / row.days) * 30;
}

export default function CompareClient({ rows }: CompareClientProps) {
  const [selected, setSelected] = useState<number[]>([]);
  const [query, setQuery] = useState('');
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const ids = (params.get('plans') ?? '')
      .split(',')
      .map((value) => Number(value))
      .filter((value) => Number.isFinite(value) && rows.some((row) => row.id === value))
      .slice(0, 3);
    if (ids.length) setSelected(ids);
    setHydrated(true);
  }, [rows]);

  useEffect(() => {
    if (!hydrated) return;
    const next = selected.length ? `#plans=${selected.join(',')}` : window.location.pathname;
    window.history.replaceState(null, '', next);
  }, [hydrated, selected]);

  const byId = useMemo(() => new Map(rows.map((row) => [row.id, row])), [rows]);
  const chosen = selected
    .map((id) => byId.get(id))
    .filter((row): row is PlanRow => Boolean(row));

  const matches = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return [];
    return rows
      .filter((row) => !selected.includes(row.id))
      .filter((row) => `${row.name} ${row.brand} ${row.categoryLabel}`.toLowerCase().includes(needle))
      .slice(0, 12);
  }, [rows, query, selected]);

  const lowestMonthly = useMemo(() => {
    const values = chosen
      .map(monthly)
      .filter((value): value is number => value !== null);
    return values.length ? Math.min(...values) : null;
  }, [chosen]);

  const add = (id: number) => {
    setSelected((current) => (current.includes(id) || current.length >= 3 ? current : [...current, id]));
    setQuery('');
  };

  const remove = (id: number) => {
    setSelected((current) => current.filter((value) => value !== id));
  };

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
        <WaIcon size={14} />
        Order
      </a>
    );
  };

  return (
    <div>
      <section className="compare-picker" aria-labelledby="compare-picker-heading">
        <h2 id="compare-picker-heading">Choose up to 3 plans</h2>
        <label className="visually-hidden" htmlFor="compare-search">
          Search plans to compare
        </label>
        <input
          id="compare-search"
          type="search"
          placeholder="Type a tool or brand — ChatGPT, Canva, NordVPN…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          disabled={selected.length >= 3}
        />

        {selected.length < 3 ? (
          query.trim() === '' ? (
            <p className="compare-hint">
              Start typing to search {rows.length} {plural(rows.length, 'plan')}, or open the{' '}
              <a href="/price-list/">full price list</a> and use the Compare checkboxes there.
            </p>
          ) : matches.length === 0 ? (
            <p className="compare-hint">No plans match “{query}”. Try a brand name instead.</p>
          ) : (
            <ul className="compare-pick-list">
              {matches.map((row) => (
                <li key={row.id}>
                  <button type="button" onClick={() => add(row.id)}>
                    <span>
                      <span className="r-title">{row.name}</span>
                      <span className="r-meta small muted">
                        {row.brand} · {row.duration}
                      </span>
                    </span>
                    <PriceBlock price={row.price} compact />
                  </button>
                </li>
              ))}
            </ul>
          )
        ) : (
          <p className="compare-hint">Three plans selected. Remove one to swap it for another.</p>
        )}

        {chosen.length > 0 && (
          <ul className="selected-plans" aria-label="Selected plans">
            {chosen.map((row) => (
              <li key={row.id}>
                {row.name}
                <button type="button" onClick={() => remove(row.id)} aria-label={`Remove ${row.name}`}>
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </section>

      {chosen.length === 0 ? (
        <p className="compare-hint" style={{ marginTop: 'var(--s-5)' }}>
          Pick at least two plans above to see a side-by-side table. The curated comparisons below
          are ready to read.
        </p>
      ) : (
        <div className="compare-output">
          <table className="price-table">
            <caption>Selected plans compared</caption>
            <thead>
              <tr>
                <th scope="col">
                  <span className="visually-hidden">Feature</span>
                </th>
                {chosen.map((row) => (
                  <th scope="col" key={row.id}>
                    <a href={row.url}>{row.name}</a>
                    <span className="small muted" style={{ display: 'block', fontWeight: 400 }}>
                      {row.brand}
                    </span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Price</th>
                {chosen.map((row) => (
                  <td className="num" key={row.id}>
                    <PriceBlock price={row.price} compact />
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row">≈ USD</th>
                {chosen.map((row) => (
                  <td className="num" key={row.id}>
                    {row.price === null ? '—' : `≈ $${usdValue(row.price)}`}
                  </td>
                ))}
              </tr>
              <tr>
                <th scope="row">Duration</th>
                {chosen.map((row) => (
                  <td key={row.id}>{row.duration}</td>
                ))}
              </tr>
              <tr>
                <th scope="row">Warranty</th>
                {chosen.map((row) => (
                  <td key={row.id}>{row.warranty}</td>
                ))}
              </tr>
              <tr>
                <th scope="row">Account type</th>
                {chosen.map((row) => (
                  <td key={row.id}>{row.type}</td>
                ))}
              </tr>
              <tr>
                <th scope="row">Cost per month</th>
                {chosen.map((row) => {
                  const value = monthly(row);
                  return (
                    <td className="num" key={row.id}>
                      {value === null ? '—' : formatPKR(Math.round(value))}
                      {value !== null && value === lowestMonthly && (
                        <span className="lowest-tag">Lowest per month</span>
                      )}
                    </td>
                  );
                })}
              </tr>
              <tr>
                <th scope="row">Delivery</th>
                {chosen.map((row) => (
                  <td key={row.id}>On WhatsApp</td>
                ))}
              </tr>
              <tr>
                <th scope="row">Order</th>
                {chosen.map((row) => (
                  <td key={row.id}>{orderCell(row)}</td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}

      <p className="compare-hint" style={{ marginTop: 'var(--s-4)' }}>
        USD figures are approximate at Rs. {SITE.usdRate}/$; you always pay the PKR price shown.
        The address bar keeps your selection, so you can bookmark or share this comparison.
      </p>
    </div>
  );
}
