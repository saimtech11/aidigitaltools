'use client';

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import ThemeToggle from './ThemeToggle';
import CurrencyToggle from './CurrencyToggle';
import SearchBox from './SearchBox';
import Icon from './Icon';
import Logo from './Logo';
import WaIcon from './WaIcon';
import { waGeneric } from '@/lib/wa';

type HeaderProps = {
  categories: { slug: string; label: string }[];
  counts: Record<string, number>;
  brands: { slug: string; name: string; category: string; count: number }[];
  productCount: number;
  hubCount: number;
};

export default function Header({
  categories,
  counts,
  brands,
  productCount,
  hubCount,
}: HeaderProps) {
  const current = usePathname() || '/';
  const [menuOpen, setMenuOpen] = useState(false);

  const isActive = (href: string) =>
    href === '/' ? current === '/' : current === href || current.startsWith(href);

  useEffect(() => {
    setMenuOpen(false);
  }, [current]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [menuOpen]);

  const brandsFor = (slug: string) =>
    brands
      .filter((brand) => brand.category === slug)
      .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name))
      .slice(0, 4);

  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <a className="brand" href="/" aria-label="AI Digital Tools — home">
          <img
            src="/logo-mark.png"
            alt="AI Digital Tools"
            width="38"
            height="38"
            loading="eager"
            decoding="async"
          />
          <span className="brand__text">
            <span className="brand__name">AI Digital Tools</span>
            <span className="brand__tag">Fixed PKR Pricing</span>
          </span>
        </a>

        <nav className="header-nav" aria-label="Main">
          <a href="/" aria-current={isActive('/') ? 'page' : undefined}>
            Home
          </a>

          <details className="nav-mega">
            <summary aria-label="Browse all categories">
              Categories
              <Icon name="chevron-down" size={14} />
            </summary>
            <div className="mega-panel">
              <div className="mega-panel__grid">
                {categories.map((cat) => (
                  <div className="mega-col" key={cat.slug}>
                    <a className="mega-col__head" href={`/category/${cat.slug}/`}>
                      {cat.label}
                      <span>{counts[cat.slug] ?? 0} plans</span>
                    </a>
                    <ul>
                      {brandsFor(cat.slug).map((brand) => (
                        <li key={brand.slug}>
                          <a href={`/${brand.slug}/`}>
                            <Logo slug={brand.slug} name={brand.name} size={24} />
                            {brand.name}
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              <div className="mega-panel__foot">
                <a href="/price-list/">Full price list</a>
                <a href="/tools/">All {productCount} tools A–Z</a>
                <a href="/tools/#hubs">All {hubCount} brands</a>
                <a href="/compare/">Compare plans</a>
              </div>
            </div>
          </details>

          <a href="/price-list/" aria-current={isActive('/price-list/') ? 'page' : undefined}>
            Price List
          </a>
          <a href="/compare/" aria-current={isActive('/compare/') ? 'page' : undefined}>
            Compare
          </a>
          <a href="/blog/" aria-current={isActive('/blog/') ? 'page' : undefined}>
            Blog &amp; Guides
          </a>
          <a href="/how-to-pay/" aria-current={isActive('/how-to-pay/') ? 'page' : undefined}>
            Payment
          </a>
          <a href="/faq/" aria-current={isActive('/faq/') ? 'page' : undefined}>
            FAQs
          </a>
        </nav>

        <div className="header-tools">
          <button
            type="button"
            className="search-trigger"
            data-search-open
            aria-label="Search tools and plans"
          >
            <Icon name="search" size={15} />
            <span>Search</span>
            <kbd>Ctrl K</kbd>
          </button>

          <a
            className="icon-btn home-icon-mobile"
            href="/"
            aria-label="Home"
            aria-current={current === '/' ? 'page' : undefined}
          >
            <Icon name="home" size={18} />
          </a>

          <button
            type="button"
            className="icon-btn search-icon-mobile"
            data-search-open
            aria-label="Search tools and plans"
          >
            <Icon name="search" size={18} />
          </button>

          <CurrencyToggle />
          <ThemeToggle />

          <a className="header-wa" href={waGeneric()} rel="noopener noreferrer">
            <WaIcon size={16} />
            WhatsApp
          </a>

          <button
            type="button"
            className="icon-btn menu-btn"
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <Icon name={menuOpen ? 'close' : 'menu'} size={20} />
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="mobile-sheet" id="mobile-menu">
          <nav aria-label="Mobile">
            <a href="/">Home</a>
            <a href="/price-list/">Price List</a>
            <a href="/compare/">Compare Plans</a>
            <a href="/blog/">Blog &amp; Guides</a>
            <a href="/how-to-pay/">How to Pay</a>
            <a href="/faq/">FAQs</a>
            <a href="/tools/">All Tools A–Z</a>
            <details>
              <summary>
                Categories
                <Icon name="chevron-down" size={16} />
              </summary>
              <ul>
                {categories.map((cat) => (
                  <li key={cat.slug}>
                    <a href={`/category/${cat.slug}/`}>
                      {cat.label} <span className="muted">({counts[cat.slug] ?? 0})</span>
                    </a>
                  </li>
                ))}
              </ul>
            </details>
            <a href="/warranty-policy/">Warranty &amp; Replacement</a>
            <a href="/about/">About</a>
            <a href="/contact/">Contact</a>
          </nav>
          <a className="btn btn--cta btn--block" href={waGeneric()} rel="noopener noreferrer">
            <WaIcon size={18} />
            Chat on WhatsApp
          </a>
        </div>
      )}

      <SearchBox />
    </header>
  );
}
