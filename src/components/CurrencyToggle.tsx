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
      /* ignore */
    }
  };

  return (
    <button
      type="button"
      className="icon-btn currency-toggle"
      id="currency-toggle"
      aria-label="Switch currency between PKR and USD"
      title={currency === 'PKR' ? 'Switch to USD' : 'Switch to PKR'}
      onClick={toggle}
    >
      <span id="currency-label">{currency}</span>
    </button>
  );
}
