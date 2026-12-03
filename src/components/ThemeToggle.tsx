// FILE: src/components/ThemeToggle.tsx
// Animated Dark/Light Theme Toggle using View Transitions API radial wipe + CSS fallback
import React from 'react';
import { Moon, Sun } from 'lucide-react';

interface ThemeToggleProps {
  theme: 'light' | 'dark';
  onToggle: (nextTheme: 'light' | 'dark') => void;
  className?: string;
}

type DocWithTransition = Document & {
  startViewTransition?: (cb: () => void) => { finished: Promise<void> };
};

export const ThemeToggle: React.FC<ThemeToggleProps> = ({ theme, onToggle, className = '' }) => {
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const next: 'light' | 'dark' = theme === 'light' ? 'dark' : 'light';
    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    const endRadius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const root = document.documentElement;
    root.style.setProperty('--theme-x', `${Math.round(x)}px`);
    root.style.setProperty('--theme-y', `${Math.round(y)}px`);
    root.style.setProperty('--theme-r', `${Math.ceil(endRadius)}px`);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const doc = document as DocWithTransition;
    if (!prefersReduced && typeof doc.startViewTransition === 'function') {
      doc.startViewTransition(() => {
        root.setAttribute('data-theme', next);
        root.classList.toggle('dark', next === 'dark');
        onToggle(next);
      });
      return;
    }

    // Smooth CSS fallback transition
    root.classList.add('theme-transitioning');
    root.setAttribute('data-theme', next);
    root.classList.toggle('dark', next === 'dark');
    onToggle(next);
    window.setTimeout(() => {
      root.classList.remove('theme-transitioning');
    }, 360);
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-label={theme === 'light' ? 'Aktifkan mode gelap' : 'Aktifkan mode terang'}
      title={theme === 'light' ? 'Mode Gelap' : 'Mode Terang'}
      className={`theme-toggle-btn flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-interactive)] ${className}`}
    >
      <span key={theme} className="theme-icon-wrap" aria-hidden="true">
        {theme === 'light' ? <Moon size={16} /> : <Sun size={16} />}
      </span>
    </button>
  );
};
