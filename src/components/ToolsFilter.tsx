'use client';

import { useEffect, useState } from 'react';

type ToolsFilterProps = {
  total: number;
};

export default function ToolsFilter({ total }: ToolsFilterProps) {
  const [shown, setShown] = useState(total);

  useEffect(() => {
    const input = document.getElementById('tools-filter') as HTMLInputElement | null;
    const rows = Array.from(document.querySelectorAll<HTMLElement>('[data-search]'));
    const groups = Array.from(document.querySelectorAll<HTMLElement>('[data-letter]'));
    if (!input) return;

    const apply = () => {
      const query = input.value.trim().toLowerCase();
      let visible = 0;
      for (const row of rows) {
        const match = !query || (row.dataset.search ?? '').includes(query);
        row.hidden = !match;
        if (match) visible++;
      }
      for (const group of groups) {
        group.hidden = !group.querySelector('[data-search]:not([hidden])');
      }
      setShown(visible);
    };

    input.addEventListener('input', apply);
    return () => input.removeEventListener('input', apply);
  }, []);

  return (
    <div className="tools__filter">
      <label className="visually-hidden" htmlFor="tools-filter">
        Filter tools
      </label>
      <input
        id="tools-filter"
        type="search"
        placeholder="Filter by tool, brand or plan…"
        autoComplete="off"
      />
      <span className="small muted" id="tools-count" aria-live="polite">
        {shown} {shown === 1 ? 'tool' : 'tools'}
      </span>
    </div>
  );
}
