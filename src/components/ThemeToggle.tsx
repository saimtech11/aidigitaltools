'use client';

import { useEffect, useState } from 'react';
import Icon from './Icon';

type Choice = 'system' | 'light' | 'dark';
const ORDER: Choice[] = ['system', 'light', 'dark'];

export default function ThemeToggle() {
  const [choice, setChoice] = useState<Choice>('system');

  const apply = (next: Choice) => {
    const dark =
      next === 'dark' ||
      (next === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    const root = document.documentElement;
    root.dataset.theme = dark ? 'dark' : 'light';
    root.dataset.themeChoice = next;
    setChoice(next);
  };

  useEffect(() => {
    const root = document.documentElement;
    const stored = (root.dataset.themeChoice as Choice) || 'system';
    apply(ORDER.includes(stored) ? stored : 'system');
  }, []);

  const cycle = () => {
    const current = (document.documentElement.dataset.themeChoice as Choice) || 'system';
    const next = ORDER[(ORDER.indexOf(current) + 1) % ORDER.length];
    apply(next);
    try {
      localStorage.setItem('theme', next);
    } catch {
      /* storage may be blocked */
    }
  };

  return (
    <button
      type="button"
      className="icon-btn"
      id="theme-toggle"
      aria-label={`Change colour theme (currently ${choice})`}
      title={`Theme: ${choice}`}
      onClick={cycle}
    >
      <Icon name={choice === 'dark' ? 'moon' : 'sun'} size={18} />
    </button>
  );
}
