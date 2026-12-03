'use client';

import { Fragment, useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from 'react';
import Icon from './Icon';
import { waGeneric } from '@/lib/wa';

type PagefindResult = {
  data: () => Promise<{ url: string; excerpt: string; meta: Record<string, string> }>;
};
type Pagefind = {
  search: (query: string) => Promise<{ results: PagefindResult[] }>;
  options?: (options: object) => void;
};

type Group = 'Brands' | 'Plans' | 'Categories' | 'Pages';
type Result = { url: string; title: string; excerpt: string; group: Group };

const strip = (html: string) => html.replace(/<[^>]+>/g, '').trim();

function groupFor(url: string): Group {
  if (url.startsWith('/category/')) return 'Categories';
  const segments = url.split('/').filter(Boolean);
  if (segments.length === 0) return 'Pages';
  if (segments.length === 1) return 'Brands';
  if (segments.length === 2) return 'Plans';
  return 'Pages';
}

const GROUP_ORDER: Group[] = ['Brands', 'Plans', 'Categories', 'Pages'];

export default function SearchBox() {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const pagefindRef = useRef<Pagefind | null>(null);
  const loadingRef = useRef<Promise<void> | null>(null);
  const timerRef = useRef<number | undefined>(undefined);
  const [results, setResults] = useState<Result[]>([]);
  const [message, setMessage] = useState('Type a brand, plan or page name.');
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
    window.setTimeout(() => inputRef.current?.focus(), 0);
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

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        open();
        return;
      }
      if (event.key === '/' && !typing) {
        event.preventDefault();
        open();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const render = async (query: string) => {
    if (!query.trim()) {
      setResults([]);
      setMessage('Type a brand, plan or page name.');
      return;
    }

    await load();
    const pagefind = pagefindRef.current;
    if (!pagefind) return;

    setSearching(true);
    try {
      const found = await pagefind.search(query.trim());
      const items = await Promise.all(found.results.slice(0, 10).map((result) => result.data()));
      if (!items.length) {
        setResults([]);
        setMessage('No match.');
      } else {
        setResults(
          items.map((item) => ({
            url: item.url,
            title: item.meta.title || item.url,
            excerpt: strip(item.excerpt),
            group: groupFor(item.url),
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

  const move = (direction: 1 | -1) => {
    const links = Array.from(listRef.current?.querySelectorAll<HTMLAnchorElement>('a') ?? []);
    if (!links.length) return;
    const active = document.activeElement as HTMLElement | null;
    const index = links.indexOf(active as HTMLAnchorElement);
    const next =
      index === -1
        ? direction === 1
          ? 0
          : links.length - 1
        : (index + direction + links.length) % links.length;
    links[next].focus();
  };

  const onKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      move(1);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      move(-1);
    }
  };

  const grouped = GROUP_ORDER.map((group) => ({
    group,
    items: results.filter((result) => result.group === group),
  })).filter((entry) => entry.items.length > 0);

  return (
    <dialog
      className="search-dialog"
      id="search-dialog"
      aria-label="Search AI Digital Tools"
      ref={dialogRef}
    >
      <div className="search-dialog__head">
        <Icon name="search" size={20} />
        <input
          type="search"
          id="search-input"
          placeholder="Search ChatGPT, Canva, Netflix, VPN…"
          autoComplete="off"
          aria-label="Search tools"
          ref={inputRef}
          onInput={onInput}
          onKeyDown={onKeyDown}
        />
        <button type="button" className="search-close" data-search-close>
          Esc
        </button>
      </div>

      <ul className="search-results" id="search-results" aria-live="polite" ref={listRef}>
        {grouped.map(({ group, items }) => (
          <Fragment key={group}>
            <li>
              <p className="search-group">{group}</p>
            </li>
            {items.map((item) => (
              <li key={item.url}>
                <a href={item.url}>
                  <span>
                    <span className="r-title">{item.title}</span>
                    <span className="r-meta">{item.excerpt}</span>
                  </span>
                </a>
              </li>
            ))}
          </Fragment>
        ))}
        {grouped.length === 0 && (
          <li className="search-empty">
            {searching ? (
              'Searching…'
            ) : (
              <>
                {message}{' '}
                <a href={waGeneric()} rel="noopener noreferrer">
                  Ask us on WhatsApp →
                </a>
              </>
            )}
          </li>
        )}
      </ul>

      <div className="search-foot">
        <span>↑↓ to navigate</span>
        <span>↵ to open</span>
        <span>esc to close</span>
      </div>
    </dialog>
  );
}
