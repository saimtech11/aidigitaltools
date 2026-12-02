'use client';

import { usePathname } from 'next/navigation';
import ThemeToggle from './ThemeToggle';
import CurrencyToggle from './CurrencyToggle';
import SearchBox from './SearchBox';

type HeaderProps = {
  categories: { slug: string; label: string }[];
  counts: Record<string, number>;
  productCount: number;
  hubCount: number;
};

export default function Header({ categories, counts, productCount, hubCount }: HeaderProps) {
  const current = usePathname() || '/';
  const isActive = (href: string) => current === href || current.startsWith(href);

  return (
    <header className="site-header">
      <div className="wrap site-header__inner">
        <a className="site-header__brand" href="/" aria-label="AI Digital Tools — home">
          <img src="/logo-mark.png" alt="" width="44" height="44" loading="eager" decoding="async" />
          <span>AI Digital Tools</span>
        </a>

        <details className="mega">
          <summary aria-label="Browse all categories">
            <svg
              viewBox="0 0 24 24"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              aria-hidden="true"
            >
              <path d="M4 7h16M4 12h16M4 17h10" />
            </svg>
            Browse
          </summary>
          <div className="mega__panel">
            {categories.map((cat) => (
              <a
                href={`/category/${cat.slug}/`}
                key={cat.slug}
                aria-current={isActive(`/category/${cat.slug}/`) ? 'page' : undefined}
              >
                <span>{cat.label}</span>
                <span className="mega__count">{counts[cat.slug] ?? 0}</span>
              </a>
            ))}
            <a href="/tools/">
              <span>All tools A–Z</span>
              <span className="mega__count">{productCount}</span>
            </a>
            <a href="/tools/#hubs">
              <span>All brands</span>
              <span className="mega__count">{hubCount}</span>
            </a>
          </div>
        </details>

        <nav className="nav" aria-label="Main">
          <ul className="nav__list">
            <li>
              <a href="/tools/" aria-current={isActive('/tools/') ? 'page' : undefined}>
                All tools
              </a>
            </li>
            <li>
              <a href="/how-to-pay/" aria-current={isActive('/how-to-pay/') ? 'page' : undefined}>
                How to pay
              </a>
            </li>
            <li>
              <a
                href="/warranty-policy/"
                aria-current={isActive('/warranty-policy/') ? 'page' : undefined}
              >
                Warranty
              </a>
            </li>
            <li>
              <a href="/faq/" aria-current={isActive('/faq/') ? 'page' : undefined}>
                FAQ
              </a>
            </li>
          </ul>
        </nav>

        <div className="site-header__actions">
          <SearchBox />
          <CurrencyToggle />
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
