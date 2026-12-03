'use client';

import { useEffect, useState } from 'react';

type Currency = 'PKR' | 'USD';

export default function CurrencyToggle() {
  const [currency, setCurrency] = useState<Currency>('PKR');

  const apply = (next: Currency) => {
    document.documentElement.dataset.currency = next;
    setCurrency(next);
  };

  useEffect(() => {
    const stored = document.documentElement.dataset.currency === 'USD' ? 'USD' : 'PKR';
    apply(stored);
  }, []);

  const toggle = () => {
    const next: Currency = document.documentElement.dataset.currency === 'USD' ? 'PKR' : 'USD';
    apply(next);
    try {
      localStorage.setItem('currency', next);
    } catch {
      /* storage may be blocked */
    }
  };

  return (
    <button
      type="button"
      className="currency-switch"
      id="currency-toggle"
      aria-label={`Switch currency. Currently showing ${currency}.`}
      title={currency === 'PKR' ? 'Switch to USD' : 'Switch to PKR'}
      onClick={toggle}
    >
      <span data-ccy="PKR">PKR</span>
      <span data-ccy="USD">USD</span>
    </button>
  );
}
