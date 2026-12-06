import { useEffect, useState } from 'react';

export type ViewMode = 'grid' | 'list';

export function useViewMode(key: string, initial: ViewMode) {
  const k = `sayari-view-${key}`;
  const [mode, setMode] = useState<ViewMode>(() => (localStorage.getItem(k) as ViewMode) || initial);
  useEffect(() => { localStorage.setItem(k, mode); }, [k, mode]);
  return [mode, setMode] as const;
}

export function useTheme() {
  const [dark, setDark] = useState(() => localStorage.getItem('sayari-theme') === 'dark');
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('sayari-theme', dark ? 'dark' : 'light');
  }, [dark]);
  return [dark, setDark] as const;
}
