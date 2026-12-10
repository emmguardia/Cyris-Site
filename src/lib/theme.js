import { useEffect, useState } from 'react';

const KEY = 'cyris-theme';

/** Thème sombre (par défaut) ou clair, mémorisé dans le navigateur. */
export function useTheme() {
  const [theme, setTheme] = useState(
    () => document.documentElement.getAttribute('data-theme') || 'sombre'
  );

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'sombre' ? '#13253C' : '#F3EEE5');
    try { localStorage.setItem(KEY, theme); } catch { /* stockage indisponible */ }
  }, [theme]);

  return [theme, () => setTheme((t) => (t === 'sombre' ? 'clair' : 'sombre'))];
}
