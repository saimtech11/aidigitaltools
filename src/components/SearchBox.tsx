'use client';

import { useEffect, useRef, useState } from 'react';

type PagefindResult = {
  data: () => Promise<{ url: string; excerpt: string; meta: Record<string, string> }>;
};
type Pagefind = {
  search: (query: string) => Promise<{ results: PagefindResult[] }>;
  options?: (options: object) => void;
};

type Result = { url: string; title: string; excerpt: string };

const strip = (html: string) => html.replace(/<[^>]+>/g, '').trim();

export default function SearchBox() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const pagefindRef = useRef<Pagefind | null>(null);
  const loadingRef = useRef<Promise<void> | null>(null);
  const timerRef = useRef<number | undefined>(undefined);
  const [results, setResults] = useState<Result[]>([]);
  const [message, setMessage] = useState('Type a tool, brand or plan name.');
  const [searching, setSearching] = useState(false);

  const load = () => {
    if (pagefindRef.current) return Promise.resolve();
    if (loadingRef.current) return loadingRef.current;

    const modulePath = '/pagefind/pagefind.js';
    loadingRef.current = import(
      /* webpackIgnore: true */ /* turbopackIgnore: true */ modulePath
    )
      .then((mod: Pagefind) => {
        pagefindRef.current = mod;
        mod.options?.({ excerptLength: 20 });
      })
      .catch(() => {
        setMessage('Search is available on the published site.');
      });
    return loadingRef.current;
  };

  const open = () => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    void load();
    inputRef.current?.focus();
  };

  useEffect(() => {
    const triggers = Array.from(document.querySelectorAll<HTMLElement>('[data-search-open]'));
    const closes = Array.from(document.querySelectorAll<HTMLElement>('[data-search-close]'));
    const dialog = dialogRef.current;

    const onTrigger = () => open();
    const onClose = () => dialog?.close();
    const onBackdrop = (event: MouseEvent) => {
      if (event.target === dialog) dialog?.close();
    };

    triggers.forEach((trigger) => trigger.addEventListener('click', onTrigger));
    closes.forEach((close) => close.addEventListener('click', onClose));
    dialog?.addEventListener('click', onBackdrop);

    return () => {
      triggers.forEach((trigger) => trigger.removeEventListener('click', onTrigger));
      closes.forEach((close) => close.removeEventListener('click', onClose));
      dialog?.removeEventListener('click', onBackdrop);
    };
  }, []);

  const render = async (query: string) => {
    if (!query.trim()) {
      setResults([]);
      setMessage('Type a tool, brand or plan name.');
      return;
    }

    await load();
    const pagefind = pagefindRef.current;
    if (!pagefind) return;

    setSearching(true);
    try {
      const found = await pagefind.search(query.trim());
      const items = await Promise.all(found.results.slice(0, 8).map((result) => result.data()));
      if (!items.length) {
        setResults([]);
        setMessage('No matches. Try a brand name, or browse all tools.');
      } else {
        setResults(
          items.map((item) => ({
            url: item.url,
            title: item.meta.title || item.url,
            excerpt: strip(item.excerpt),
          })),
        );
      }
    } finally {
      setSearching(false);
    }
  };

  const onInput = () => {
    window.clearTimeout(timerRef.current);
    const value = inputRef.current?.value ?? '';
    timerRef.current = window.setTimeout(() => void render(value), 120);
  };

  return (
    <>
      <button
        type="button"
        className="icon-btn"
        data-search-open
        aria-label="Search tools"
        title="Search tools"
      >
        <svg
          viewBox="0 0 24 24"
          width="18"
          height="18"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.9"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="6.5" />
          <path d="m16 16 4.5 4.5" />
        </svg>
      </button>

      <dialog className="search-dialog" id="search-dialog" aria-label="Search AI Digital Tools" ref={dialogRef}>
        <div className="search-dialog__head">
          <input
            type="search"
            id="search-input"
            placeholder="ChatGPT, Canva, Netflix…"
            autoComplete="off"
            aria-label="Search tools"
            ref={inputRef}
            onInput={onInput}
          />
          <button type="button" className="btn btn--ghost" data-search-close>
            Close
          </button>
        </div>
        <ul className="search-results" id="search-results" aria-live="polite">
          {results.length > 0 ? (
            results.map((item) => (
              <li key={item.url}>
                <a href={item.url}>
                  <span className="r-title">{item.title}</span>
                  <span className="r-meta">{item.excerpt}</span>
                </a>
              </li>
            ))
          ) : (
            <li className="muted small" style={{ padding: 'var(--s-3) var(--s-4)' }}>
              {searching ? 'Searching…' : message}
            </li>
          )}
        </ul>
      </dialog>
    </>
  );
}
