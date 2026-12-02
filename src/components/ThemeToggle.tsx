'use client';

import { useEffect, useState } from 'react';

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
      <svg
        viewBox="0 0 24 24"
        width="18"
        height="18"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.7"
        aria-hidden="true"
      >
        <circle cx="12" cy="12" r="4.2" />
        <path d="M12 2.5v2M12 19.5v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M2.5 12h2M19.5 12h2M4.2 19.8l1.4-1.4M18.4 5.6l1.4-1.4" />
      </svg>
    </button>
  );
}
